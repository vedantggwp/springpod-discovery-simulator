import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type CoreMessage } from "ai";
import { createServerClient } from "@/lib/supabase";
import { AI_CONFIG } from "@/lib/ai-config";
import { jsonError } from "@/lib/api-errors";
import { CHAT_LIMITS, CRITICAL_SYSTEM_PREFIX, SYSTEM_PROMPT_RULES } from "@/lib/constants";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { scenarios, type ScenarioId } from "@/lib/scenarios";

// CRITICAL: Prevent Vercel serverless timeout (default 10-15s)
export const maxDuration = 30;

/** Allow only safe scenario IDs (alphanumeric, hyphen, underscore; 1–64 chars). */
const SCENARIO_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

/** Client transcripts may contain dialogue only; callers cannot add system instructions. */
const VALID_ROLES = new Set<CoreMessage["role"]>(["user", "assistant"]);

/**
 * Parse + validate the raw POST body into a typed shape, OR a 4xx Response.
 *
 * Why this exists: previously the route did `body as { messages?: unknown }` then later
 * `messages as CoreMessage[]` — two casts that bypass real validation and let the model
 * receive arbitrary objects. This parser proves at the boundary that every message has a
 * valid role enum + string content within length limits before anything downstream runs.
 */
type ParsedChatRequest = { scenarioId: string; messages: CoreMessage[] };

export function parseChatRequest(body: unknown): ParsedChatRequest | Response {
  if (!body || typeof body !== "object") {
    return jsonError("INVALID_REQUEST", "Invalid request body", 400);
  }
  const { scenarioId, messages } = body as { scenarioId?: unknown; messages?: unknown };

  if (typeof scenarioId !== "string" || !scenarioId) {
    return jsonError("INVALID_REQUEST", "Scenario ID required", 400);
  }
  if (!SCENARIO_ID_REGEX.test(scenarioId)) {
    return jsonError("INVALID_REQUEST", "Invalid scenario ID", 400);
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return jsonError("INVALID_REQUEST", "Messages required", 400);
  }
  if (messages.length > CHAT_LIMITS.MAX_MESSAGES_PER_REQUEST) {
    return jsonError("INVALID_REQUEST", "Too many messages", 400);
  }

  const maxUserLength = CHAT_LIMITS.MAX_MESSAGE_LENGTH;
  const maxAssistantLength = CHAT_LIMITS.MAX_ASSISTANT_MESSAGE_LENGTH;
  let totalContentLength = 0;
  const parsed: CoreMessage[] = [];
  for (const msg of messages) {
    if (!msg || typeof msg !== "object") {
      return jsonError("INVALID_REQUEST", "Invalid message format", 400);
    }
    const m = msg as Record<string, unknown>;
    if (typeof m.role !== "string" || !VALID_ROLES.has(m.role as CoreMessage["role"])) {
      return jsonError("INVALID_REQUEST", "Invalid message role", 400);
    }
    if (typeof m.content !== "string") {
      return jsonError("INVALID_REQUEST", "Invalid message content", 400);
    }
    if (m.role === "user" && m.content.length > maxUserLength) {
      return jsonError(
        "MESSAGE_TOO_LONG",
        `Message too long (max ${maxUserLength} characters)`,
        400
      );
    }
    if (m.role === "assistant" && m.content.length > maxAssistantLength) {
      return jsonError("INVALID_REQUEST", "Assistant message too long", 400);
    }
    totalContentLength += m.content.length;
    if (totalContentLength > CHAT_LIMITS.MAX_REQUEST_CONTENT_LENGTH) {
      return jsonError("INVALID_REQUEST", "Conversation too long", 400);
    }
    parsed.push({ role: m.role as CoreMessage["role"], content: m.content } as CoreMessage);
  }

  return { scenarioId, messages: parsed };
}

/**
 * Resolve the system prompt for `scenarioId`, preferring the DB row but falling back
 * to the hardcoded `lib/scenarios.ts` map when the DB is unreachable.
 *
 * Fallback policy (NARROW): only infrastructure failures (network, timeout, paused
 * project, missing table, RLS block, etc.) trigger the hardcoded fallback. A clean
 * "no such row" (`PGRST116`) is treated as a legitimate "scenario doesn't exist" and
 * returns null so the caller can respond 400.
 *
 * To widen the policy (any error → fallback), remove the PGRST116 branch.
 * To narrow further (only thrown errors → fallback), remove the `if (data) return …`
 * block's surrounding try/catch and rely solely on the catch.
 *
 * Returns the system prompt string, or null if the scenario truly doesn't exist anywhere.
 */
async function resolveSystemPrompt(scenarioId: string): Promise<string | null> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("scenarios")
      .select("system_prompt")
      .eq("id", scenarioId)
      .single<{ system_prompt: string }>();

    if (data) return data.system_prompt;

    // PGRST116 = no rows. Legitimate "ID doesn't exist" — don't degrade to hardcoded.
    if (error?.code === "PGRST116") return null;

    // Any other returned error (network, table missing, RLS, paused project) =>
    // fall through to hardcoded fallback so chat keeps working.
    if (process.env.NODE_ENV === "development" && error) {
      console.warn(
        "Supabase scenario fetch returned error, falling back to hardcoded:",
        error.message
      );
    }
  } catch (dbError) {
    // Synchronous/thrown failure (e.g. createServerClient throws on missing env).
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "Supabase scenario fetch threw, falling back to hardcoded:",
        dbError instanceof Error ? dbError.message : "unknown"
      );
    }
  }

  const fallback = scenarios[scenarioId as ScenarioId];
  return fallback?.systemPrompt ?? null;
}

export async function POST(req: Request) {
  try {
    // Require JSON
    const contentType = req.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      return jsonError("INVALID_REQUEST", "Unsupported Media Type", 415);
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return jsonError("NOT_CONFIGURED", "AI service not configured", 503);
    }
    const openrouter = createOpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey,
    });

    // Rate limit by client identifier (Upstash when env set, else in-memory)
    const clientId = getClientIdentifier(req);
    const { ok: rateOk, retryAfterMs } = await checkRateLimit(clientId);
    if (!rateOk) {
      return jsonError("RATE_LIMITED", "Too Many Requests", 429, {
        retryAfterMs,
        headers: {
          "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
        },
      });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonError("INVALID_REQUEST", "Invalid JSON", 400);
    }

    const parsed = parseChatRequest(body);
    if (parsed instanceof Response) return parsed;

    const systemPrompt = await resolveSystemPrompt(parsed.scenarioId);
    if (!systemPrompt) {
      return jsonError("SCENARIO_NOT_FOUND", "Invalid scenario", 400);
    }

    const fullSystemPrompt = CRITICAL_SYSTEM_PREFIX + "\n\n" + systemPrompt + SYSTEM_PROMPT_RULES;

    await new Promise((resolve) => setTimeout(resolve, AI_CONFIG.thinkingDelayMs));

    try {
      const result = await streamText({
        model: openrouter(AI_CONFIG.primary.model),
        system: fullSystemPrompt,
        messages: parsed.messages,
        maxTokens: AI_CONFIG.primary.maxTokens,
      });
      return result.toDataStreamResponse();
    } catch (primaryError) {
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "Primary model failed, trying fallback:",
          primaryError instanceof Error ? primaryError.message : "unknown"
        );
      }
      try {
        const result = await streamText({
          model: openrouter(AI_CONFIG.fallback.model),
          system: fullSystemPrompt,
          messages: parsed.messages,
          maxTokens: AI_CONFIG.fallback.maxTokens,
        });
        return result.toDataStreamResponse();
      } catch {
        if (process.env.NODE_ENV === "development") {
          console.error("Fallback model also failed");
        }
        return jsonError("AI_UNAVAILABLE", "AI service unavailable", 503);
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Chat API error:", error instanceof Error ? error.message : "unknown");
    }
    return jsonError("AI_UNAVAILABLE", "AI service unavailable", 503);
  }
}
