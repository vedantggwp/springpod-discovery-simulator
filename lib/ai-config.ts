/**
 * AI configuration for the interview roleplay.
 *
 * OpenRouter's family aliases keep the demo on a supported model without
 * hard-coding a retired snapshot.
 */

export const AI_CONFIG = {
  primary: {
    model: "~anthropic/claude-haiku-latest",
    maxTokens: 1000,
  },

  fallback: {
    model: "~anthropic/claude-sonnet-latest",
    maxTokens: 1000,
  },

  thinkingDelayMs: 800,
};
