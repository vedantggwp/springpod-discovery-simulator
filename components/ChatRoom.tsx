"use client";

import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import type { Message } from "ai";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { getCompletionStatus, getNewlyObtainedDetails } from "@/lib/detailsTracker";
import { BriefModal } from "./chat/BriefModal";
import { ChatComposer } from "./chat/ChatComposer";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatTranscript } from "./chat/ChatTranscript";
import { SessionFooter } from "./chat/SessionFooter";
import { useChatSession } from "./chat/useChatSession";
import { DetailsTracker } from "./DetailsTracker";
import { HintPanel } from "./HintPanel";
import type { ScenarioV2 } from "@/lib/scenarios";

const STARTER_PROMPTS = [
  "What's your current process?",
  "What's the main pain point?",
  "Who's involved in this?",
];

interface ChatRoomProps {
  scenario: ScenarioV2;
  onBack: () => void;
  restoredMessages?: Message[] | null;
}
export function ChatRoom({ scenario, onBack, restoredMessages }: ChatRoomProps) {
  const prefersReducedMotion = useReducedMotion();
  const briefModalTriggerRef = useRef<HTMLButtonElement>(null);
  const [showBriefModal, setShowBriefModal] = useState(false);
  const [uncoveredLabel, setUncoveredLabel] = useState<string | null>(null);
  const prevCompletionStatusRef = useRef<ReturnType<typeof getCompletionStatus> | null>(null);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    errorUI,
    reload,
    lastUserMessageTime,
    userMessageCount,
    isSessionEnded,
    meetingEndedByConduct,
    finalMessageFromConduct,
    isFirstMessage,
    isLastQuestion,
    maxTurns,
    resetSession,
    charLimit,
  } = useChatSession(scenario, restoredMessages);

  const clientInitials = useMemo(
    () =>
      scenario.contact_name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2),
    [scenario.contact_name]
  );

  const handleBack = useCallback(() => {
    resetSession();
    onBack();
  }, [onBack, resetSession]);

  const completionStatus = useMemo(
    () => getCompletionStatus(scenario.required_details || [], messages),
    [scenario.required_details, messages]
  );

  useEffect(() => {
    const newlyObtained = getNewlyObtainedDetails(
      prevCompletionStatusRef.current,
      completionStatus
    );
    prevCompletionStatusRef.current = completionStatus;
    if (newlyObtained.length > 0) {
      setUncoveredLabel(newlyObtained[0].label);
      const timer = setTimeout(() => setUncoveredLabel(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [completionStatus]);

  const closeBriefModal = useCallback(() => {
    setShowBriefModal(false);
    requestAnimationFrame(() => briefModalTriggerRef.current?.focus());
  }, []);

  return (
    <div className="mx-auto flex h-[100dvh] w-full max-w-4xl flex-col overflow-hidden border-x border-white/[0.09] bg-[#101820]/95">
      <ChatHeader
        scenario={scenario}
        isLoading={isLoading}
        showBriefModal={showBriefModal}
        briefModalTriggerRef={briefModalTriggerRef}
        onBack={handleBack}
        onOpenBrief={() => setShowBriefModal(true)}
      />

      <div className="grid shrink-0 grid-cols-1 border-b border-white/[0.09] sm:grid-cols-2">
        <div className="min-w-0 border-b border-white/[0.09] px-3 py-2 sm:border-b-0 sm:border-r sm:px-5">
          <DetailsTracker status={completionStatus} className="min-w-0" />
        </div>
        <div className="min-w-0 px-3 py-2 sm:px-5">
          <HintPanel
            hints={scenario.hints || []}
            messages={messages}
            lastUserMessageTime={lastUserMessageTime}
            className="min-w-0"
          />
        </div>
      </div>

      <p className="shrink-0 border-b border-white/[0.09] px-3 py-2 font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted sm:px-5">
        Objective <span className="ml-2 text-[#f2efe8]">Uncover the problem behind the brief</span>
      </p>

      <AnimatePresence>
        {uncoveredLabel ? (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-3 mt-2 shrink-0 border-l-2 border-case-amber bg-[#1b2a35] px-3 py-2 sm:mx-5"
          >
            <span className="font-body text-sm text-[#f2efe8]">
              New signal: <strong className="text-case-amber">{uncoveredLabel}</strong>
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ChatTranscript
        messages={messages}
        clientInitials={clientInitials}
        prefersReducedMotion={prefersReducedMotion}
        isLoading={isLoading}
        error={error}
        errorUI={errorUI}
        reload={reload}
        onBack={handleBack}
      />

      <SessionFooter
        isSessionEnded={isSessionEnded}
        meetingEndedByConduct={meetingEndedByConduct}
        finalMessageFromConduct={finalMessageFromConduct}
        completionStatus={completionStatus}
        userMessageCount={userMessageCount}
        maxTurns={maxTurns}
        prefersReducedMotion={prefersReducedMotion}
        onBack={handleBack}
      >
        <ChatComposer
          input={input}
          onInputChange={handleInputChange}
          onSend={handleSubmit}
          isDisabled={isLoading}
          isLastQuestion={isLastQuestion}
          charLimit={charLimit}
          suggestedQuestions={isFirstMessage ? STARTER_PROMPTS : undefined}
        />
      </SessionFooter>

      <BriefModal scenario={scenario} open={showBriefModal} onClose={closeBriefModal} />
    </div>
  );
}
