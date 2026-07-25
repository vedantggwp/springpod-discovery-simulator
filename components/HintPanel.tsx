"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Message } from "ai";
import type { ScenarioHint } from "@/lib/scenarios";
import { cn } from "@/lib/utils";

interface HintPanelProps {
  hints: ScenarioHint[];
  messages: Message[];
  lastUserMessageTime: number | null;
  className?: string;
}

interface ActiveHint {
  hint: ScenarioHint;
  triggeredAt: number;
  dismissed: boolean;
}

export function HintPanel({
  hints,
  messages,
  lastUserMessageTime,
  className,
}: HintPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeHints, setActiveHints] = useState<ActiveHint[]>([]);
  const [usedHintIds, setUsedHintIds] = useState<Set<string>>(new Set());
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const allHints = hints;

  useEffect(() => {
    if (!isExpanded) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isExpanded]);

  // Check for keyword-triggered hints based on AI responses
  const checkKeywordHints = useCallback(() => {
    const assistantMessages = messages.filter((m) => m.role === "assistant");
    const latestAssistantContent = assistantMessages
      .slice(-2)
      .map((m) => m.content.toLowerCase())
      .join(" ");

    allHints.forEach((hint) => {
      if (hint.trigger !== "keyword" || !hint.keywords) return;
      if (usedHintIds.has(hint.id)) return;

      const hasKeyword = hint.keywords.some((keyword) =>
        latestAssistantContent.includes(keyword.toLowerCase())
      );

      if (hasKeyword) {
        setActiveHints((prev) => {
          if (prev.some((h) => h.hint.id === hint.id)) return prev;
          return [...prev, { hint, triggeredAt: Date.now(), dismissed: false }];
        });
      }
    });
  }, [messages, allHints, usedHintIds]);

  // Check for time-based hints.
  // The ref tracks "this hint has a live or already-fired timer". A hint stays in the set
  // after it fires (so we don't schedule a duplicate on the next re-render). On effect
  // teardown, we cancel any pending timers AND unmark *those* hints so a subsequent
  // re-run can re-schedule them — otherwise a cleanup-without-fire would permanently
  // suppress the hint.
  const timerCreatedForRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!lastUserMessageTime) return;
    const scheduledHints = timerCreatedForRef.current;

    const timeBasedHints = allHints.filter(
      (h) =>
        h.trigger === "time" &&
        h.delaySeconds &&
        !usedHintIds.has(h.id) &&
        !scheduledHints.has(h.id)
    );

    const timerEntries = timeBasedHints.map((hint) => {
      // Mark as scheduled so a re-render mid-delay doesn't create a duplicate timer.
      scheduledHints.add(hint.id);
      const id = setTimeout(() => {
        setActiveHints((prev) => {
          if (prev.some((h) => h.hint.id === hint.id)) return prev;
          return [...prev, { hint, triggeredAt: Date.now(), dismissed: false }];
        });
        // Timer fired — keep `hint.id` in the ref so we don't re-fire on next re-render.
      }, (hint.delaySeconds || 30) * 1000);
      return { hintId: hint.id, timerId: id };
    });

    return () => {
      // Cancel pending timers AND unmark them so a subsequent re-run can re-schedule.
      timerEntries.forEach(({ hintId, timerId }) => {
        clearTimeout(timerId);
        scheduledHints.delete(hintId);
      });
    };
  }, [lastUserMessageTime, allHints, usedHintIds]);

  // Trigger keyword check when messages change
  useEffect(() => {
    checkKeywordHints();
  }, [checkKeywordHints]);

  const dismissHint = (hintId: string) => {
    setActiveHints((prev) =>
      prev.map((h) => (h.hint.id === hintId ? { ...h, dismissed: true } : h))
    );
    setUsedHintIds((prev) => new Set([...prev, hintId]));
  };

  const showManualHint = () => {
    const manualHints = allHints.filter(
      (h) => h.trigger === "manual" && !usedHintIds.has(h.id)
    );
    if (manualHints.length > 0) {
      const randomHint = manualHints[Math.floor(Math.random() * manualHints.length)];
      setActiveHints((prev) => {
        if (prev.some((h) => h.hint.id === randomHint.id)) return prev;
        return [...prev, { hint: randomHint, triggeredAt: Date.now(), dismissed: false }];
      });
    }
  };

  const visibleHints = activeHints.filter((h) => !h.dismissed);
  const remainingManualHints = allHints.filter(
    (h) => h.trigger === "manual" && !usedHintIds.has(h.id)
  ).length;

  const getCategoryIcon = (category: ScenarioHint["category"]) => {
    switch (category) {
      case "discovery":
        return "DISC";
      case "technical":
        return "TECH";
      case "relationship":
        return "REL";
      default:
        return "NOTE";
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Hint Button & Panel */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label={`Hints panel. ${visibleHints.length} hints available. Click to ${isExpanded ? "collapse" : "expand"}.`}
        className={cn(
          "w-full flex items-center gap-3 py-1.5 bg-transparent transition-colors duration-200",
          "focus-visible:ring-2 focus-visible:ring-case-amber"
        )}
      >
        <span className="case-label">Guidance</span>

        {/* Label */}
        <div className="flex-1 text-left">
          <span className="font-body text-sm text-[#f2efe8]">
            {visibleHints.length > 0 ? (
              <span className="text-case-amber">
                {visibleHints.length} hint{visibleHints.length !== 1 ? "s" : ""} available
              </span>
            ) : (
              "Available on request"
            )}
          </span>
        </div>

        {/* Badge for new hints */}
        {visibleHints.length > 0 && !isExpanded ? (
          <span className="font-heading text-[10px] tabular-nums text-case-amber">
            {visibleHints.length}
          </span>
        ) : null}

        {/* Expand indicator */}
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="font-heading text-[10px] text-case-muted"
        >
          +
        </motion.span>
      </button>

      {/* Expanded Panel */}
      <AnimatePresence>
        {isExpanded ? (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 border-t border-white/[0.09] pt-3">
              <h3 className="case-label mb-3">
                Guidance
              </h3>

              {/* Active Hints */}
              {visibleHints.length > 0 ? (
                <ul className="space-y-3">
                  {visibleHints.map((item) => (
                    <motion.li
                      key={item.hint.id}
                      initial={prefersReducedMotion ? {} : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="relative border-l-2 border-case-amber bg-white/[0.02] p-3"
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-heading text-[9px] tracking-[0.12em] text-case-muted">
                          {getCategoryIcon(item.hint.category)}
                        </span>
                        <p className="flex-1 font-body text-sm text-[#f2efe8]">
                          {item.hint.hint}
                        </p>
                        <button
                          onClick={() => dismissHint(item.hint.id)}
                          aria-label="Dismiss hint"
                          className="text-gray-500 hover:text-gray-300 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                      <span className="mt-2 inline-block font-body text-xs text-case-muted capitalize">
                        {item.hint.category}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-sm leading-6 text-case-muted">
                  No contextual hint has appeared. You can request one below.
                </p>
              )}

              {/* Request Hint Button */}
              {remainingManualHints > 0 ? (
                <button
                  onClick={showManualHint}
                  className={cn(
                    "mt-4 w-full py-2 px-3",
                    "font-heading text-[10px] uppercase tracking-[0.14em] text-case-amber",
                    "border border-white/[0.12]",
                    "hover:bg-white/[0.03] transition-colors",
                    "focus-visible:ring-2 focus-visible:ring-case-amber"
                  )}
                >
                  Show me a hint ({remainingManualHints} remaining)
                </button>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
