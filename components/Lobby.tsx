"use client";

import Link from "next/link";
import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ScenarioV2 } from "@/lib/scenarios";

interface LobbyProps {
  scenarios: ScenarioV2[];
  onSelect: (scenarioId: string) => void;
  isLoading?: boolean;
}
interface ScenarioRowProps {
  scenario: ScenarioV2;
  onSelect: () => void;
  index: number;
}

const ScenarioRow = memo(function ScenarioRow({
  scenario,
  onSelect,
  index,
}: ScenarioRowProps) {
  const prefersReducedMotion = useReducedMotion();
  const caseNumber = String(index + 1).padStart(2, "0");

  return (
    <motion.li
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.45 }}
      className="border-t border-white/[0.09]"
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Open brief for ${scenario.company_name}`}
        className="group grid w-full grid-cols-[3.25rem_1fr] gap-x-4 gap-y-3 py-5 text-left transition-colors hover:bg-white/[0.025] focus-visible:bg-white/[0.035] sm:grid-cols-[4rem_1.3fr_0.8fr_auto] sm:items-center sm:gap-6 sm:px-2"
      >
        <span className="font-heading text-xs tracking-[0.2em] text-case-muted tabular-nums">
          {caseNumber}
        </span>

        <span className="min-w-0">
          <span className="block font-body text-lg font-semibold text-[#f2efe8] sm:text-xl">
            {scenario.company_name}
          </span>
          <span className="mt-1 block font-body text-sm leading-5 text-case-muted">
            {scenario.company_tagline}
          </span>
        </span>

        <span className="col-start-2 flex flex-wrap gap-x-4 gap-y-1 font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted sm:col-start-auto">
          <span>{scenario.company_industry}</span>
          <span>{scenario.difficulty}</span>
          <span>{scenario.max_turns} questions</span>
        </span>

        <span className="col-start-2 font-heading text-[11px] uppercase tracking-[0.18em] text-case-amber sm:col-start-auto">
          Open brief <span aria-hidden="true">↗</span>
        </span>
      </button>
    </motion.li>
  );
});

export function Lobby({ scenarios, onSelect, isLoading }: LobbyProps) {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8 sm:px-10 sm:py-12"
    >
      <a
        href="#engagements"
        className="absolute left-[-9999px] top-4 z-[100] bg-case-amber px-4 py-2 font-heading text-xs uppercase tracking-widest text-black focus:left-4"
      >
        Skip to engagements
      </a>

      <header className="border-t-2 border-case-amber pt-5 case-enter">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="case-label">Casebook / fictional client briefs</p>
          <p className="font-heading text-xs tracking-[0.08em] text-case-muted">
            Three cases · 15 questions each
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-[minmax(0,1fr)_18rem] sm:items-end">
          <div>
            <h1 className="max-w-3xl font-body text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-[#f2efe8] sm:text-6xl">
              Find the question behind the brief.
            </h1>
            <p className="mt-6 max-w-2xl font-body text-base leading-7 text-case-muted sm:text-lg">
              Practise a client discovery interview under a fixed question budget.
              The client reveals useful detail only when the question earns it.
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-white/[0.09] pt-4 sm:grid-cols-1">
            <div className="sm:flex sm:items-baseline sm:justify-between">
              <dt className="case-label">Practice</dt>
              <dd className="mt-1 font-body text-sm text-[#f2efe8]">Brief → interview</dd>
            </div>
            <div className="sm:flex sm:items-baseline sm:justify-between">
              <dt className="case-label">Feedback</dt>
              <dd className="mt-1 font-body text-sm text-[#f2efe8]">Topic coverage</dd>
            </div>
            <div className="sm:flex sm:items-baseline sm:justify-between">
              <dt className="case-label">Session</dt>
              <dd className="mt-1 font-body text-sm text-[#f2efe8]">30 min local</dd>
            </div>
          </dl>
        </div>
      </header>

      <Link
        href="/workbench"
        className="mt-10 flex min-h-14 flex-col justify-between gap-2 border-y border-white/[0.13] bg-case-panel/70 px-4 py-4 transition-colors hover:bg-case-raised focus-visible:bg-case-raised sm:flex-row sm:items-center"
      >
        <span>
          <span className="case-label text-case-teal">Response checks</span>
          <span className="mt-1 block max-w-2xl font-body text-sm leading-6 text-case-muted">
            Inspect a prompt and client response for known leaks, role breaks, and missing evidence.
          </span>
        </span>
        <span className="shrink-0 font-heading text-sm font-semibold text-case-amber">
          Open workbench <span aria-hidden="true">→</span>
        </span>
      </Link>

      <section id="engagements" aria-labelledby="engagements-heading" className="mt-16">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 id="engagements-heading" className="case-label">
            Select an engagement
          </h2>
          <span className="font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted">
            Choose a case
          </span>
        </div>

        {isLoading ? (
          <div
            className="border-y border-white/[0.09] py-10 font-body text-sm text-case-muted"
            role="status"
            aria-live="polite"
          >
            Loading practice cases…
          </div>
        ) : scenarios.length > 0 ? (
          <ul
            className="border-b border-white/[0.09]"
            aria-label={`${scenarios.length} client engagements available`}
          >
            {scenarios.map((scenario, index) => (
              <ScenarioRow
                key={scenario.id}
                scenario={scenario}
                index={index}
                onSelect={() => onSelect(scenario.id)}
              />
            ))}
          </ul>
        ) : (
          <p className="border-y border-white/[0.09] py-10 font-body text-sm text-case-muted">
            No practice cases are available.
          </p>
        )}
      </section>

      <footer className="mt-auto border-t border-white/[0.09] pt-5">
        <p className="max-w-3xl font-body text-xs leading-5 text-case-muted">
          All organisations, people and figures in the simulator are fictional practice material.
          This is an independent, unsolicited prototype and is not an official Springpod product.
        </p>
      </footer>
    </main>
  );
}
