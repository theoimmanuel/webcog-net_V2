"use client";

/**
 * SeatSelection — step 3 of the shared Booking_Task (Req 10).
 *
 * Renders a 3+3 cabin seat grid (columns A–B–C | aisle | D–E–F) for rows 1–4,
 * matching the prototype's `renderSeatGrid()` exactly. Each seat is one of:
 *   - occupied  — disabled, cannot be selected
 *   - available — clickable; hoverable
 *   - selected  — highlighted in blue; click again to deselect
 *
 * Only one seat can be selected at a time. `onSelect` is called with the new
 * seat id on selection, or `null` on deselection. The parent BookingTask
 * controls the "Konfirmasi Kursi" button enable state via the return value
 * rather than here — this component is purely presentational.
 */

import { useState } from "react";

/** Seat identifier, e.g. "2B". */
export type SeatId = string;

/** Seat surcharge added to the ticket price at the summary step. */
export const SEAT_FEE_IDR = 50_000;

/** Seats that are pre-occupied (unavailable for selection). */
export const OCCUPIED_SEATS: readonly SeatId[] = [
  "1A", "1F", "2C", "2D", "3B", "3E", "4A", "4D",
];

const COLUMNS = ["A", "B", "C", "D", "E", "F"] as const;
const ROWS = [1, 2, 3, 4] as const;

export interface SeatSelectionProps {
  /**
   * Called with the seat id when a seat is selected, or `null` when the
   * currently selected seat is deselected.
   */
  onSelect: (seatId: SeatId | null) => void;
  /** Pre-select a seat (e.g. when navigating back). */
  initialSelection?: SeatId;
}

export default function SeatSelection({
  onSelect,
  initialSelection,
}: SeatSelectionProps) {
  const [selected, setSelected] = useState<SeatId | null>(
    initialSelection ?? null,
  );

  function handleSeatClick(seatId: SeatId) {
    if (OCCUPIED_SEATS.includes(seatId)) return;
    if (selected === seatId) {
      setSelected(null);
      onSelect(null);
    } else {
      setSelected(seatId);
      onSelect(seatId);
    }
  }

  function seatVariant(seatId: SeatId): "occupied" | "selected" | "available" {
    if (OCCUPIED_SEATS.includes(seatId)) return "occupied";
    if (selected === seatId) return "selected";
    return "available";
  }

  const seatClass: Record<"occupied" | "selected" | "available", string> = {
    available:
      "border-neutral-600 bg-neutral-800 text-neutral-400 hover:border-blue-400 hover:text-neutral-100 cursor-pointer",
    occupied:
      "border-neutral-700 bg-neutral-900 text-neutral-700 cursor-not-allowed",
    selected:
      "border-blue-500 bg-blue-600 text-white cursor-pointer",
  };

  return (
    <section aria-labelledby="seat-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="seat-heading" className="text-xl font-semibold">
          Pilih Kursi
        </h2>
        <p className="text-sm text-neutral-400">
          Pilih satu kursi yang tersedia. Biaya tambahan kursi: Rp 50.000.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-400">
        <span className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-600 bg-neutral-800 text-xs text-neutral-400">
            ○
          </span>
          Tersedia
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-700 bg-neutral-900 text-xs text-neutral-700">
            ✕
          </span>
          Terisi
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-blue-500 bg-blue-600 text-xs text-white">
            ★
          </span>
          Dipilih
        </span>
      </div>

      {/* Seat grid */}
      <div className="inline-flex flex-col gap-1.5" role="group" aria-label="Peta kursi pesawat">
        {/* Column header row */}
        <div className="flex items-center gap-1.5">
          {/* Spacer for row-number column */}
          <div className="w-7 shrink-0" />
          {COLUMNS.map((col, ci) => (
            <>
              {ci === 3 && (
                <div key="aisle-header" className="w-5 shrink-0" />
              )}
              <div
                key={col}
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center text-xs font-bold text-neutral-500"
              >
                {col}
              </div>
            </>
          ))}
        </div>

        {/* Seat rows */}
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-1.5">
            {/* Row number */}
            <div className="w-7 shrink-0 text-right text-xs text-neutral-500">
              {row}
            </div>

            {COLUMNS.map((col, ci) => {
              const seatId: SeatId = `${row}${col}`;
              const variant = seatVariant(seatId);
              return (
                <>
                  {ci === 3 && (
                    <div key={`aisle-${row}`} className="w-5 shrink-0" />
                  )}
                  <button
                    key={seatId}
                    type="button"
                    disabled={variant === "occupied"}
                    aria-label={
                      variant === "occupied"
                        ? `Kursi ${seatId} terisi`
                        : variant === "selected"
                          ? `Kursi ${seatId} dipilih — klik untuk batalkan pilihan`
                          : `Pilih kursi ${seatId}`
                    }
                    aria-pressed={variant === "selected"}
                    onClick={() => handleSeatClick(seatId)}
                    className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded border text-xs font-semibold transition-colors ${seatClass[variant]}`}
                  >
                    {seatId}
                  </button>
                </>
              );
            })}
          </div>
        ))}
      </div>

      {selected && (
        <p className="text-sm text-blue-300">
          Kursi dipilih: <strong>{selected}</strong>
        </p>
      )}
    </section>
  );
}
