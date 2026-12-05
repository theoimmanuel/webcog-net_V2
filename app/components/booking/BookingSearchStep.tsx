"use client";

/**
 * BookingSearchStep — step 1 of the shared Booking_Task (Req 10).
 *
 * Displays a prefilled, read-only search form (Jakarta CGK → Bali DPS, one
 * adult, departure set 7 days from today) so every participant starts with an
 * identical task context regardless of the date they run the study. The single
 * "Cari Penerbangan" button calls `onSearch()`, which the parent BookingTask
 * uses to advance to the flight-list step.
 *
 * The fields are presented as read-only inputs — not disabled — so screen
 * readers can still read their values. The task instruction note keeps the
 * participant anchored to the goal.
 */

/** Returns today + 7 days as "YYYY-MM-DD". */
function departureDateDefault(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export interface BookingSearchStepProps {
  /** Called when the participant clicks the "Cari Penerbangan" button. */
  onSearch: () => void;
}

export default function BookingSearchStep({ onSearch }: BookingSearchStepProps) {
  const departureDate = departureDateDefault();

  return (
    <section aria-labelledby="search-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="search-heading" className="text-xl font-semibold">
          Cari Penerbangan
        </h2>
        <p
          role="note"
          className="rounded-lg border border-blue-700/50 bg-blue-900/20 px-4 py-3 text-sm text-blue-200"
        >
          Tugas Anda: temukan penerbangan pagi termurah Jakarta → Bali dan
          selesaikan pemesanan.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="bs-from" className="text-sm font-medium text-neutral-300">
              Dari
            </label>
            <input
              id="bs-from"
              type="text"
              readOnly
              value="Jakarta (CGK)"
              className="rounded-md border border-neutral-700 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 cursor-default"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="bs-to" className="text-sm font-medium text-neutral-300">
              Ke
            </label>
            <input
              id="bs-to"
              type="text"
              readOnly
              value="Bali (DPS)"
              className="rounded-md border border-neutral-700 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 cursor-default"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="bs-date" className="text-sm font-medium text-neutral-300">
              Tanggal Keberangkatan
            </label>
            <input
              id="bs-date"
              type="date"
              readOnly
              value={departureDate}
              className="rounded-md border border-neutral-700 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 cursor-default"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="bs-pax" className="text-sm font-medium text-neutral-300">
              Penumpang
            </label>
            <input
              id="bs-pax"
              type="text"
              readOnly
              value="1 Dewasa"
              className="rounded-md border border-neutral-700 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 cursor-default"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSearch}
        className="inline-flex w-fit items-center rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        Cari Penerbangan →
      </button>
    </section>
  );
}
