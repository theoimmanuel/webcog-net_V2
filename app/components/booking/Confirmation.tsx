"use client";

/**
 * Confirmation — final step of the shared Booking_Task (Req 10.3, 11.2).
 *
 * Reaching this screen is the Booking_Task completion signal: the task is now
 * done and `onComplete` fires exactly once so the harness can stop the scenario
 * timer (Req 11.2). The timing module itself is wired by the harness; here the
 * component is only responsible for calling `onComplete` on mount and rendering
 * the booking summary.
 *
 * The booking code passed from `BookingTask` is displayed prominently so the
 * researcher can verify task completion.
 */

import { useEffect, useRef } from "react";
import type { Flight } from "@/app/components/booking/FlightList";
import type { BookingFormValues } from "@/app/components/booking/BookingForm";

export interface ConfirmationProps {
  /** The booked flight. */
  flight: Flight;
  /** The submitted passenger details. */
  booking: BookingFormValues;
  /** The booking code generated once by BookingTask. */
  bookingCode: string;
  /**
   * Called once when the confirmation screen is reached — the completion signal
   * for the Booking_Task (Req 10.3, 11.2).
   */
  onComplete: () => void;
}

/** Format a rupiah amount for display, e.g. 980000 -> "Rp 980.000". */
function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export default function Confirmation({
  flight,
  booking,
  bookingCode,
  onComplete,
}: ConfirmationProps) {
  // Fire the completion signal exactly once, even under React Strict Mode's
  // double-invocation of effects in development.
  const firedRef = useRef(false);
  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    onComplete();
  }, [onComplete]);

  return (
    <section
      aria-labelledby="confirmation-heading"
      data-testid="booking-confirmation"
      className="flex flex-col gap-6"
    >
      {/* Success icon + heading */}
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-900/40 text-3xl text-emerald-400 ring-1 ring-emerald-700"
        >
          ✓
        </div>
        <h2 id="confirmation-heading" className="text-2xl font-semibold text-emerald-300">
          Pemesanan Berhasil!
        </h2>
      </div>

      {/* Booking code */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm text-neutral-400">Kode Booking</span>
        <span className="font-mono text-3xl font-bold tracking-widest text-blue-400">
          {bookingCode}
        </span>
      </div>

      {/* Summary */}
      <dl className="grid grid-cols-[minmax(0,8rem)_1fr] gap-x-6 gap-y-2 rounded-lg border border-neutral-700 bg-neutral-900/40 px-4 py-4 text-sm">
        <dt className="text-neutral-400">Penumpang</dt>
        <dd className="text-neutral-100">{booking.fullName}</dd>

        <dt className="text-neutral-400">Penerbangan</dt>
        <dd className="text-neutral-100">
          {flight.airline} ({flight.id})
        </dd>

        <dt className="text-neutral-400">Rute</dt>
        <dd className="text-neutral-100">
          {flight.from} {flight.departure} → {flight.to} {flight.arrival}
        </dd>

        <dt className="text-neutral-400">Total</dt>
        <dd className="text-neutral-100">{formatIdr(flight.priceIdr)}</dd>
      </dl>

      <p className="rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-center text-sm text-neutral-400">
        Tugas selesai. Silakan beritahu peneliti bahwa Anda telah menyelesaikan
        proses pemesanan.
      </p>
    </section>
  );
}
