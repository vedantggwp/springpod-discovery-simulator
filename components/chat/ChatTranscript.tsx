import { useEffect, useRef } from "react";
import type { Message } from "ai";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { getDisplayContentIfEndMeeting } from "@/lib/constants";
import { cn, safeMarkdownLink } from "@/lib/utils";
import type { ErrorDisplay } from "./useChatSession";

interface ChatTranscriptProps {
  messages: Message[];
  clientInitials: string;
  prefersReducedMotion: boolean | null;
  isLoading: boolean;
  error: Error | undefined;
  errorUI: ErrorDisplay;
  reload: () => void;
  onBack: () => void;
}
export function ChatTranscript({
  messages,
  clientInitials,
  prefersReducedMotion,
  isLoading,
  error,
  errorUI,
  reload,
  onBack,
}: ChatTranscriptProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, prefersReducedMotion]);

  return (
    <div
      className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5 sm:px-5"
      aria-live="polite"
      aria-label="Chat messages"
    >
      {messages.map((message) => {
        const isAssistant = message.role === "assistant";

        return (
          <motion.div
            key={message.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={cn("flex min-w-0 gap-3", isAssistant ? "justify-start" : "justify-end")}
          >
            {isAssistant ? (
              <>
                <span
                  className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center bg-[#1b2a35] font-heading text-[9px] text-case-amber"
                  aria-hidden="true"
                >
                  {clientInitials}
                </span>
                <div className="min-w-0 max-w-[82%] border-l border-white/[0.09] pl-3 sm:max-w-[72%]">
                  <span className="case-label">Client</span>
                  <div className="prose prose-invert prose-sm mt-2 break-words font-body text-base leading-7 text-[#f2efe8]">
                    <ReactMarkdown urlTransform={safeMarkdownLink}>
                      {getDisplayContentIfEndMeeting(message.content).displayContent}
                    </ReactMarkdown>
                  </div>
                </div>
              </>
            ) : (
              <div className="min-w-0 max-w-[86%] bg-[#1b2a35] px-4 py-3 sm:max-w-[72%]">
                <span className="case-label">You</span>
                <p className="mt-2 break-words font-body text-base leading-7 text-[#f2efe8]">
                  {message.content}
                </p>
              </div>
            )}
          </motion.div>
        );
      })}

      {isLoading ? (
        <div className="flex items-center gap-3" role="status">
          <span className="h-2 w-2 bg-case-amber" aria-hidden="true" />
          <span className="font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted">
            Client is composing…
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="border-t border-white/[0.09] py-5 text-center">
          <p className="font-body text-sm text-red-300">{errorUI.message}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
            {errorUI.canRetry ? (
              <button
                type="button"
                onClick={() => reload()}
                disabled={isLoading}
                className="font-heading text-[10px] uppercase tracking-[0.16em] text-case-amber disabled:opacity-50"
              >
                {errorUI.retryLabel}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onBack}
              className="font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted hover:text-case-amber"
            >
              {errorUI.canRetry ? "Back to cases" : errorUI.retryLabel}
            </button>
          </div>
        </div>
      ) : null}

      <div ref={messagesEndRef} />
    </div>
  );
}
