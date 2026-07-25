import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { CompletionStatus } from "@/lib/detailsTracker";

interface SessionFooterProps {
  children: ReactNode;
  isSessionEnded: boolean;
  meetingEndedByConduct: boolean;
  finalMessageFromConduct: string | null;
  completionStatus: CompletionStatus;
  userMessageCount: number;
  maxTurns: number;
  prefersReducedMotion: boolean | null;
  onBack: () => void;
}
export function SessionFooter({
  children,
  isSessionEnded,
  meetingEndedByConduct,
  finalMessageFromConduct,
  completionStatus,
  userMessageCount,
  maxTurns,
  prefersReducedMotion,
  onBack,
}: SessionFooterProps) {
  if (isSessionEnded) {
    return (
      <div className="shrink-0 border-t border-white/[0.09] px-4 py-6 text-center">
        <p className="font-body text-base text-[#f2efe8]">
          {meetingEndedByConduct ? "The client ended the meeting." : "The question budget is complete."}
        </p>
        {finalMessageFromConduct ? (
          <p className="mt-2 font-body text-sm italic text-case-muted">
            &ldquo;{finalMessageFromConduct}&rdquo;
          </p>
        ) : (
          <p className="mt-2 font-body text-sm text-case-muted">
            You surfaced {completionStatus.requiredObtained}/{completionStatus.requiredTotal} signals
            across {userMessageCount} questions.
          </p>
        )}
        <button
          type="button"
          onClick={onBack}
          className="mt-5 font-heading text-[10px] uppercase tracking-[0.16em] text-case-amber"
        >
          Interview another client
        </button>
      </div>
    );
  }

  const questionsLeft = maxTurns - userMessageCount;

  return (
    <>
      {children}
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/[0.09] px-3 py-2 sm:px-5">
        <span className="case-label">Question budget</span>
        <motion.span
          key={userMessageCount}
          initial={prefersReducedMotion ? false : { opacity: 0.5 }}
          animate={{ opacity: 1 }}
          className="font-heading text-[10px] uppercase tracking-[0.16em] tabular-nums text-case-amber"
          aria-label={`Questions ${userMessageCount} of ${maxTurns}. ${questionsLeft} left.`}
        >
          {String(userMessageCount).padStart(2, "0")} / {String(maxTurns).padStart(2, "0")}
          <span className="ml-3 text-case-muted">{questionsLeft} left</span>
        </motion.span>
      </div>
    </>
  );
}
