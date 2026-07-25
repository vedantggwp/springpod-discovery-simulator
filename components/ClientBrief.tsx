"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ScenarioV2 } from "@/lib/scenarios";

interface ClientBriefProps {
  scenario: ScenarioV2;
  onStartMeeting: () => void;
  onBack: () => void;
}
export function ClientBrief({ scenario, onStartMeeting, onBack }: ClientBriefProps) {
  const prefersReducedMotion = useReducedMotion();
  const reveal = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 },
      };

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/[0.09]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <button
            type="button"
            onClick={onBack}
            className="font-heading text-[11px] uppercase tracking-[0.18em] text-case-amber transition-opacity hover:opacity-75"
          >
            <span aria-hidden="true">←</span> Cases
          </button>
          <span className="case-label">Client brief / fictional case</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-10 sm:py-14">
        <motion.section {...reveal} className="border-t-2 border-case-amber pt-6">
          <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_15rem] sm:items-end">
            <div>
              <p className="case-label">{scenario.company_industry} / {scenario.difficulty}</p>
              <h1 className="mt-5 max-w-3xl font-body text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-[#f2efe8] sm:text-5xl">
                {scenario.company_name}
              </h1>
              <p className="mt-4 font-body text-base text-case-muted">
                {scenario.company_tagline}
              </p>
            </div>

            <dl className="grid gap-3 border-t border-white/[0.09] pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="case-label">Question budget</dt>
                <dd className="font-heading text-sm tabular-nums text-[#f2efe8]">
                  {scenario.max_turns}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="case-label">Contact</dt>
                <dd className="max-w-[9rem] text-right font-body text-sm text-[#f2efe8]">
                  {scenario.contact_name}
                </dd>
              </div>
            </dl>
          </div>
        </motion.section>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-12">
            {scenario.company_why_contacted ? (
              <motion.section {...reveal}>
                <h2 className="case-label">The opening signal</h2>
                <blockquote className="mt-4 border-l-2 border-case-amber pl-5 font-body text-xl leading-8 text-[#f2efe8]">
                  {scenario.company_why_contacted}
                </blockquote>
              </motion.section>
            ) : null}

            {(scenario.company_context ?? []).length > 0 ? (
              <motion.section {...reveal}>
                <h2 className="case-label">Known before the meeting</h2>
                <ul className="mt-4 border-t border-white/[0.09]">
                  {(scenario.company_context ?? []).map((item, index) => (
                    <li
                      key={item}
                      className="grid grid-cols-[2.25rem_1fr] gap-3 border-b border-white/[0.09] py-3"
                    >
                      <span className="font-heading text-[10px] tabular-nums text-case-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-body text-sm leading-6 text-[#f2efe8]">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.section>
            ) : null}

            {scenario.company_background ? (
              <motion.section {...reveal}>
                <h2 className="case-label">Context</h2>
                <p className="mt-4 max-w-2xl font-body text-base leading-7 text-case-muted">
                  {scenario.company_background}
                </p>
              </motion.section>
            ) : null}
          </div>

          <motion.aside {...reveal} className="border-t border-white/[0.09] pt-5 lg:sticky lg:top-8 lg:self-start">
            <p className="case-label">Your contact</p>
            <div className="mt-5 flex items-center gap-4">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#1b2a35] font-heading text-sm text-case-amber"
                aria-hidden="true"
              >
                {scenario.contact_name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div className="min-w-0">
                <h2 className="font-body text-lg font-semibold text-[#f2efe8]">
                  {scenario.contact_name}
                </h2>
                <p className="mt-1 font-body text-sm leading-5 text-case-muted">
                  {scenario.contact_role}
                </p>
              </div>
            </div>

            {scenario.contact_communication_style ? (
              <p className="mt-5 border-t border-white/[0.09] pt-5 font-body text-sm leading-6 text-case-muted">
                {scenario.contact_communication_style}
              </p>
            ) : null}

            <button
              type="button"
              onClick={onStartMeeting}
              className={cn(
                "mt-7 w-full bg-case-amber px-4 py-3 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#101820]",
                "transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2"
              )}
            >
              Start interview <span aria-hidden="true">→</span>
            </button>
            <p className="mt-3 font-body text-xs leading-5 text-case-muted">
              Ask one question at a time. Coverage is a prompt, not a score.
            </p>
          </motion.aside>
        </div>

        <p className="mt-14 border-t border-white/[0.09] pt-5 font-body text-xs leading-5 text-case-muted">
          This organisation, contact and all figures are fictional practice material.
        </p>
      </main>
    </div>
  );
}
