"use client";

/**
 * OrderSummary — step 5 of the shared Booking_Task (Req 10).
 *
 * Displays a full order summary (flight, seat, passenger details, pricing) and
 * a generated booking code before the participant confirms. The "Konfirmasi &
 * Bayar" button calls `onConfirm()`, which advances BookingTask to the final
 * confirmation step. An optional `onBack` prop allows navigating back to the
 * passenger-data step.
 */

import type { Flight } from "@/app/components/booking/FlightList";
import type { BookingFormValues } from "@/app/components/booking/BookingForm";
import { SEAT_FEE_IDR } from "@/app/components/booking/SeatSelection";

/** Format a rupiah amount for display, e.g. 980000 → "Rp 980.000". */
function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export interface OrderSummaryProps {
  /** The flight chosen in step 2. */
  flight: Flight;
  /** The seat chosen in step 3. */
  seatId: string;
  /** The passenger data submitted in step 4. */
  booking: BookingFormValues;
  /** Booking confirmation code generated once by BookingTask. */
  bookingCode: string;
  /** Called when the participant clicks "Konfirmasi & Bayar". */
  onConfirm: () => void;
  /** Optional back navigation to the passenger-data step. */
  onBack?: () => void;
}

export default function OrderSummary({
  flight,
  seatId,
  booking,
  bookingCode,
  onConfirm,
  onBack,
}: OrderSummaryProps) {
  const total = flight.priceIdr + SEAT_FEE_IDR;

  return (
    <section aria-labelledby="summary-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="summary-heading" className="text-xl font-semibold">
          Ringkasan Pesanan
        </h2>
        <p className="text-sm text-neutral-400">
          Periksa kembali detail pesanan Anda sebelum mengkonfirmasi.
        </p>
      </div>

      {/* Booking code */}
      <div className="flex flex-col gap-1 rounded-lg border border-neutral-700 bg-neutral-900/60 px-4 py-3">
        <span className="text-xs font-medium uppercase tracking-widest text-neutral-500">
          Kode Booking
        </span>
        <span className="font-mono text-2xl font-bold tracking-widest text-blue-400">
          {bookingCode}
        </span>
      </div>

      {/* Summary details */}
      <dl className="grid grid-cols-[minmax(0,8rem)_1fr] gap-x-6 gap-y-3 rounded-lg border border-neutral-700 bg-neutral-900/40 px-5 py-5 text-sm">
        {/* Flight section */}
        <dt className="text-neutral-500">Maskapai</dt>
        <dd className="font-medium text-neutral-100">
          {flight.airline}{" "}
          <span className="text-neutral-500">({flight.id})</span>
        </dd>

        <dt className="text-neutral-500">Rute</dt>
        <dd className="text-neutral-100">
          {flight.from} → {flight.to}
        </dd>

        <dt className="text-neutral-500">Jadwal</dt>
        <dd className="text-neutral-100">
          {flight.departure} – {flight.arrival}
        </dd>

        <dt className="text-neutral-500">Kursi</dt>
        <dd className="text-neutral-100">{seatId}</dd>

        {/* Passenger section */}
        <dt className="border-t border-neutral-800 pt-3 text-neutral-500">
          Nama
        </dt>
        <dd className="border-t border-neutral-800 pt-3 text-neutral-100">
          {booking.fullName}
        </dd>

        <dt className="text-neutral-500">Email</dt>
        <dd className="text-neutral-100">{booking.email}</dd>

        <dt className="text-neutral-500">Telepon</dt>
        <dd className="text-neutral-100">{booking.phone}</dd>

        {/* Pricing section */}
        <dt className="border-t border-neutral-800 pt-3 text-neutral-500">
          Harga Tiket
        </dt>
        <dd className="border-t border-neutral-800 pt-3 text-neutral-100">
          {formatIdr(flight.priceIdr)}
        </dd>

        <dt className="text-neutral-500">Biaya Kursi</dt>
        <dd className="text-neutral-100">{formatIdr(SEAT_FEE_IDR)}</dd>

        <dt className="border-t border-neutral-800 pt-3 text-base font-semibold text-neutral-100">
          Total
        </dt>
        <dd className="border-t border-neutral-800 pt-3 text-base font-bold text-blue-400">
          {formatIdr(total)}
        </dd>
      </dl>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center rounded-md border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-neutral-200 transition hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            ← Kembali
          </button>
        )}
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          Konfirmasi &amp; Bayar →
        </button>
      </div>
    </section>
  );
}
