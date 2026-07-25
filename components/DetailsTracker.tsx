"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { CompletionStatus } from "@/lib/detailsTracker";
import { cn } from "@/lib/utils";

interface DetailsTrackerProps {
  status: CompletionStatus;
  className?: string;
}

export function DetailsTracker({ status, className }: DetailsTrackerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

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

  const { details, requiredObtained, requiredTotal, percentage, allRequiredComplete } =
    status;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Compact Progress Bar (Always Visible) */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label={`Information gathered: ${percentage}%. Click to ${isExpanded ? "collapse" : "expand"} details.`}
        className={cn(
          "w-full flex items-center gap-3 py-1.5 bg-transparent",
          "transition-colors duration-200",
          "focus-visible:ring-2 focus-visible:ring-case-amber"
        )}
      >
        {/* Fuel-gauge progress bar (green → case-teal) with optional shimmer */}
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-sm text-gray-300 shrink-0">
              {allRequiredComplete ? (
                <span className="text-case-amber">Required signals found</span>
              ) : (
                "Discovery coverage"
              )}
            </span>
            <span className="font-body text-xs text-case-muted shrink-0">
              {requiredObtained}/{requiredTotal}
            </span>
          </div>
          <div className="h-0.5 w-full bg-white/[0.08] overflow-hidden">
            <div
              className="relative h-full transition-all duration-500 ease-out overflow-hidden"
              style={{
                width: `${percentage}%`,
                background: "#9fd8e8",
              }}
            />
          </div>
        </div>

        {/* Expand indicator */}
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="font-heading text-[10px] text-case-muted"
        >
          +
        </motion.span>
      </button>

      {/* Expanded Checklist */}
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
                Signals to test
              </h3>

              <ul className="space-y-2">
                {details.map((item) => {
                  const isRequired = item.detail.priority === "required";
                  const isObtained = item.obtained;

                  return (
                    <li
                      key={item.detail.id}
                      className={cn(
                        "flex items-start gap-2 font-body text-sm",
                        isObtained ? "text-case-amber" : "text-case-muted"
                      )}
                    >
                      {/* Checkbox */}
                      <span
                        className={cn(
                          "w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center",
                          "border text-sm",
                          isObtained
                            ? "bg-case-amber/20 border-case-amber text-case-amber"
                            : "border-white/[0.16]"
                        )}
                      >
                        {isObtained ? "✓" : ""}
                      </span>

                      {/* Label */}
                      <div className="flex-1">
                        <span className={cn(isObtained && "line-through opacity-70")}>
                          {item.detail.label}
                        </span>
                        {!isRequired && (
                          <span className="ml-1 text-sm text-gray-600">
                            (optional)
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Completion Message */}
              {allRequiredComplete ? (
                <motion.div
                  initial={prefersReducedMotion ? {} : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mt-4 border-l-2 border-case-amber bg-white/[0.02] p-2"
                >
                  <p className="font-body text-sm text-[#f2efe8]">
                    All required signals have been surfaced.
                  </p>
                </motion.div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
