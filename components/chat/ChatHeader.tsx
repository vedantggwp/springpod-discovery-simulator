import type { RefObject } from "react";
import type { ScenarioV2 } from "@/lib/scenarios";

interface ChatHeaderProps {
  scenario: ScenarioV2;
  isLoading: boolean;
  showBriefModal: boolean;
  briefModalTriggerRef: RefObject<HTMLButtonElement | null>;
  onBack: () => void;
  onOpenBrief: () => void;
}
export function ChatHeader({
  scenario,
  isLoading,
  showBriefModal,
  briefModalTriggerRef,
  onBack,
  onOpenBrief,
}: ChatHeaderProps) {
  const initials = scenario.contact_name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-white/[0.09] px-3 py-3 sm:px-5">
      <button
        type="button"
        onClick={onBack}
        aria-label="Exit interview and return to client selection"
        className="shrink-0 font-heading text-[10px] uppercase tracking-[0.16em] text-case-amber transition-opacity hover:opacity-75"
      >
        <span aria-hidden="true">←</span> Exit
      </button>

      <button
        ref={briefModalTriggerRef}
        type="button"
        onClick={onOpenBrief}
        aria-label="View client brief again"
        aria-haspopup="dialog"
        aria-expanded={showBriefModal}
        className="ml-auto flex min-w-0 items-center gap-3 text-left"
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#1b2a35] font-heading text-[10px] text-case-amber"
          aria-hidden="true"
        >
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-body text-sm font-semibold text-[#f2efe8] sm:text-base">
            {scenario.contact_name}
          </span>
          <span className="mt-0.5 block truncate font-body text-xs text-case-muted">
            {isLoading ? "Client is composing…" : `${scenario.contact_role} · ${scenario.company_name}`}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenBrief}
        className="shrink-0 border-l border-white/[0.09] pl-3 font-heading text-[10px] uppercase tracking-[0.16em] text-case-muted hover:text-case-amber sm:pl-5"
      >
        Brief
      </button>
    </header>
  );
}
