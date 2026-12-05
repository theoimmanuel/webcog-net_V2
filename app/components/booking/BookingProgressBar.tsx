"use client";

/**
 * BookingProgressBar — 6-pill step indicator for the shared Booking_Task.
 *
 * Renders one pill per step in the booking flow, each in one of three visual
 * states:
 *   - done    — step has been completed (blue-tinted)
 *   - active  — current step (solid blue)
 *   - pending — not yet reached (neutral/dim)
 *
 * Uses Tailwind only; no inline styles.
 */

import type { BookingStep } from "@/app/components/booking/BookingTask";

/** Human-readable labels for each of the 6 booking steps. */
const STEP_LABELS: Record<BookingStep, string> = {
  search:       "1. Cari",
  list:         "2. Penerbangan",
  seat:         "3. Kursi",
  form:         "4. Penumpang",
  summary:      "5. Ringkasan",
  confirmation: "6. Konfirmasi",
};

const STEP_ORDER: BookingStep[] = [
  "search",
  "list",
  "seat",
  "form",
  "summary",
  "confirmation",
];

export interface BookingProgressBarProps {
  currentStep: BookingStep;
  completedSteps: BookingStep[];
}

export default function BookingProgressBar({
  currentStep,
  completedSteps,
}: BookingProgressBarProps) {
  return (
    <nav aria-label="Progres pemesanan" className="mb-6">
      <ol className="flex flex-wrap gap-1.5">
        {STEP_ORDER.map((step) => {
          const isDone = completedSteps.includes(step);
          const isActive = currentStep === step && !isDone;

          let pillClass: string;
          let ariaCurrent: "step" | undefined;

          if (isDone) {
            pillClass =
              "border-blue-600 bg-blue-900/40 text-blue-300";
            ariaCurrent = undefined;
          } else if (isActive) {
            pillClass =
              "border-blue-500 bg-blue-600 text-white font-semibold";
            ariaCurrent = "step";
          } else {
            pillClass =
              "border-neutral-700 bg-neutral-900 text-neutral-500";
            ariaCurrent = undefined;
          }

          return (
            <li key={step} className="flex-1 min-w-[70px]">
              <div
                role="listitem"
                aria-current={ariaCurrent}
                className={`rounded-md border px-2 py-1.5 text-center text-xs tracking-wide transition-colors ${pillClass}`}
              >
                {isDone ? "✓ " : ""}{STEP_LABELS[step]}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
