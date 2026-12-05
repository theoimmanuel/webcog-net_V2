"use client";

/**
 * BookingTask — the shared booking flow used by every scenario (Req 10).
 *
 * Implements the 6-step flow ported from the approved HTML prototypes:
 *
 *   1. search       — prefilled search form (Jakarta CGK → Bali DPS)
 *   2. list         — flight selection list
 *   3. seat         — cabin seat grid (3+3, 4 rows)
 *   4. form         — passenger data (name, email, phone)
 *   5. summary      — order review with pricing and booking code
 *   6. confirmation — success screen, fires onComplete
 *
 * A single component guarantees an identical step sequence across Scenarios A,
 * B, and C (Req 10.5). Only the surrounding chrome differs per scenario; that
 * chrome is injected by the scenario view, so this component stays visually
 * neutral and renders with Tailwind classes that work in both dark and
 * high-clutter contexts.
 *
 * The step is tracked by an explicit state machine (`BookingStep`) so the
 * sequence is deterministic and testable (Property 27). Reaching the
 * confirmation step is the completion signal that calls `onComplete` exactly
 * once so the harness can stop the scenario timer (Req 11.2); the timer wiring
 * lives in the harness.
 *
 * A progress bar and collapsible task-checklist panel are always rendered so
 * participants can track where they are in the flow across all scenarios.
 */

import { useState } from "react";
import type { ScenarioId } from "@/lib/harness/session";
import { generateBookingCode } from "@/lib/booking/bookingCode";
import BookingSearchStep from "@/app/components/booking/BookingSearchStep";
import FlightList, { type Flight } from "@/app/components/booking/FlightList";
import SeatSelection, { type SeatId } from "@/app/components/booking/SeatSelection";
import BookingForm, { type BookingFormValues } from "@/app/components/booking/BookingForm";
import OrderSummary from "@/app/components/booking/OrderSummary";
import Confirmation from "@/app/components/booking/Confirmation";
import BookingProgressBar from "@/app/components/booking/BookingProgressBar";
import TaskChecklistPanel from "@/app/components/booking/TaskChecklistPanel";

/**
 * The explicit steps of the 6-step booking flow. Always traversed in this
 * order; no step may be skipped or revisited except via explicit "back"
 * navigation provided in some steps.
 */
export type BookingStep =
  | "search"
  | "list"
  | "seat"
  | "form"
  | "summary"
  | "confirmation";

export interface BookingTaskProps {
  /** Which scenario this booking task belongs to (chrome is applied elsewhere). */
  scenario: ScenarioId;
  /**
   * Called when the confirmation screen is reached — the Booking_Task
   * completion signal used to stop the scenario timer (Req 11.2).
   */
  onComplete: () => void;
  /** Optional: called if the participant leaves the task before confirmation. */
  onAbandon?: () => void;
}

export default function BookingTask({ scenario, onComplete }: BookingTaskProps) {
  const [step, setStep] = useState<BookingStep>("search");
  const [completedSteps, setCompletedSteps] = useState<BookingStep[]>([]);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [seat, setSeat] = useState<SeatId | null>(null);
  const [pendingSeat, setPendingSeat] = useState<SeatId | null>(null);
  const [booking, setBooking] = useState<BookingFormValues | null>(null);
  // Booking code is generated once per task instance and never changes.
  const [bookingCode] = useState<string>(() => generateBookingCode());

  /**
   * Mark the current step as completed, then advance to `next`.
   * Uses a functional update so back-navigation that revisits a step and
   * re-completes it does not duplicate entries.
   */
  function advanceTo(next: BookingStep): void {
    setCompletedSteps((prev) =>
      prev.includes(step) ? prev : [...prev, step],
    );
    setStep(next);
  }

  // ── Step handlers ──────────────────────────────────────────────────────────

  function handleSearch(): void {
    advanceTo("list");
  }

  function handleFlightSelect(selected: Flight): void {
    setFlight(selected);
    advanceTo("seat");
  }

  /** Seat grid calls this whenever selection changes (or is cleared). */
  function handleSeatChange(seatId: SeatId | null): void {
    setPendingSeat(seatId);
  }

  function handleSeatConfirm(): void {
    setSeat(pendingSeat);
    advanceTo("form");
  }

  function handleFormSubmit(values: BookingFormValues): void {
    setBooking(values);
    advanceTo("summary");
  }

  function handleSummaryConfirm(): void {
    advanceTo("confirmation");
  }

  // ── Back navigation ────────────────────────────────────────────────────────

  function goBack(to: BookingStep): void {
    // Remove the target step and all steps after it from completedSteps so the
    // progress bar reflects that the participant is re-doing those steps.
    const ORDER: BookingStep[] = [
      "search",
      "list",
      "seat",
      "form",
      "summary",
      "confirmation",
    ];
    const targetIndex = ORDER.indexOf(to);
    setCompletedSteps((prev) =>
      prev.filter((s) => ORDER.indexOf(s) < targetIndex),
    );
    setStep(to);
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div
      data-scenario={scenario}
      data-booking-step={step}
      className="relative flex flex-col gap-6"
    >
      <BookingProgressBar
        currentStep={step}
        completedSteps={completedSteps}
      />

      {step === "search" && (
        <BookingSearchStep onSearch={handleSearch} />
      )}

      {step === "list" && (
        <FlightList onSelect={handleFlightSelect} />
      )}

      {step === "seat" && (
        <div className="flex flex-col gap-4">
          <SeatSelection
            onSelect={handleSeatChange}
            initialSelection={pendingSeat ?? undefined}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => goBack("list")}
              className="inline-flex items-center rounded-md border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-neutral-200 transition hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            >
              ← Kembali
            </button>
            <button
              type="button"
              disabled={!pendingSeat}
              onClick={handleSeatConfirm}
              className="inline-flex items-center rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Konfirmasi Kursi →
            </button>
          </div>
        </div>
      )}

      {step === "form" && (
        <BookingForm
          onSubmit={handleFormSubmit}
          onBack={() => goBack("seat")}
        />
      )}

      {step === "summary" && flight && seat && booking && (
        <OrderSummary
          flight={flight}
          seatId={seat}
          booking={booking}
          bookingCode={bookingCode}
          onConfirm={handleSummaryConfirm}
          onBack={() => goBack("form")}
        />
      )}

      {step === "confirmation" && flight && booking && (
        <Confirmation
          flight={flight}
          booking={booking}
          bookingCode={bookingCode}
          onComplete={onComplete}
        />
      )}

      <TaskChecklistPanel
        currentStep={step}
        completedSteps={completedSteps}
      />
    </div>
  );
}

export { FlightList, BookingForm, Confirmation };
export type { Flight, BookingFormValues };
