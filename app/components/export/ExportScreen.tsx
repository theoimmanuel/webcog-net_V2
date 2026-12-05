"use client";

/**
 * ExportScreen — the study completion screen (Req 14).
 *
 * Rendered by `app/study/export/page.tsx` which passes the live session from
 * the StudyProvider. This component:
 *
 *   1. Auto-saves the collected data to the server on mount (once) via
 *      `POST /api/save-data`, writing two CSV files to the server's `/data`
 *      directory:
 *         /data/objective-{sessionId}.csv  — full objective data
 *         /data/subjective-{sessionId}.csv — NASA-TLX subjective data
 *
 *   2. Displays a session summary (participant/session IDs, scenarios completed,
 *      consent timestamp) alongside the save status.
 *
 *   3. If the auto-save fails, shows a retry button that re-triggers the save.
 *
 * The export buttons (CSV/JSON manual download) have been removed; data is now
 * saved automatically to the server. The session object is never mutated by
 * this component — the auto-save is strictly read-only (Req 14.8).
 *
 * Session resolution order:
 *   1. `session` prop (live session from StudyProvider via page.tsx)
 *   2. sessionStorage mirror (reload recovery path)
 *   3. Empty consent-pending session (no-records fallback)
 */

import { useEffect, useMemo, useState } from "react";
import { toCsv } from "@/lib/export/csv";
import { toSubjectiveCsv } from "@/lib/export/subjective-csv";
import { hasNoRecords } from "@/lib/export/json";
import type { StudySession } from "@/lib/harness/session";

const STORAGE_KEY = "webcog-net:study-session";

function createEmptySession(): StudySession {
  return {
    participantId: "",
    sessionId: "",
    consentTimestamp: null,
    consentGranted: false,
    scenarioOrder: null,
    records: {} as StudySession["records"],
    modelSizeBytes: 0,
    modelSizeExceeds: false,
    calibratedBlinkThreshold: null,
    calibrationMeanEar: null,
    calibrationSampleCount: null,
    respondent: null,
  };
}

function looksLikeSession(value: unknown): value is StudySession {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.participantId === "string" &&
    typeof v.sessionId === "string" &&
    (v.consentTimestamp === null || typeof v.consentTimestamp === "string") &&
    typeof v.records === "object" &&
    v.records !== null &&
    typeof v.modelSizeBytes === "number"
  );
}

function rehydrateSession(): StudySession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return looksLikeSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Auto-save status. */
type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface ExportScreenProps {
  /**
   * The live study session from the StudyProvider (passed by the export page).
   * When omitted the component falls back to sessionStorage rehydration or an
   * empty session.
   */
  session?: StudySession;
}

export default function ExportScreen({ session: provided }: ExportScreenProps) {
  const [session, setSession] = useState<StudySession>(
    () => provided ?? createEmptySession(),
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [savedPaths, setSavedPaths] = useState<string[]>([]);

  // Upgrade to the rehydrated/provided session on mount (browser-only).
  useEffect(() => {
    if (provided) {
      setSession(provided);
      return;
    }
    const recovered = rehydrateSession();
    if (recovered) setSession(recovered);
  }, [provided]);

  const noRecords = useMemo(() => hasNoRecords(session), [session]);

  // Count completed scenarios (records present).
  const completedCount = useMemo(
    () => Object.keys(session.records).length,
    [session],
  );

  // Auto-save effect: fires once when session is available and has records.
  // The saveStatus guard (`!== "idle"`) prevents re-triggering after the first
  // attempt. The retry button resets status to "idle" to re-trigger.
  useEffect(() => {
    if (noRecords) return;
    if (saveStatus !== "idle") return;

    setSaveStatus("saving");

    const objectiveCsv = toCsv(session);
    const subjectiveCsv = toSubjectiveCsv(session);

    fetch("/api/save-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: session.sessionId,
        objectiveCsv,
        subjectiveCsv,
      }),
    })
      .then((res) => res.json())
      .then((data: { ok: boolean; paths?: string[]; error?: string }) => {
        if (data.ok) {
          setSaveStatus("saved");
          setSavedPaths(data.paths ?? []);
        } else {
          console.error("[ExportScreen] save-data error:", data.error);
          setSaveStatus("error");
        }
      })
      .catch((err) => {
        console.error("[ExportScreen] save-data fetch failed:", err);
        setSaveStatus("error");
      });
  }, [session, saveStatus, noRecords]);

  // Format an ISO timestamp to a human-readable local string.
  function formatTimestamp(ts: string | null): string {
    if (!ts) return "—";
    try {
      return new Date(ts).toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      });
    } catch {
      return ts;
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <section
        aria-labelledby="export-heading"
        className="flex flex-col gap-8 rounded-xl border border-neutral-800 bg-neutral-950/60 p-8 shadow-lg"
      >
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium uppercase tracking-widest text-neutral-400">
            Studi selesai
          </p>
          <h1 id="export-heading" className="text-3xl font-semibold sm:text-4xl">
            Terima Kasih!
          </h1>
          <p className="text-neutral-300">
            Semua skenario telah diselesaikan. Data studi Anda sedang atau sudah
            disimpan secara otomatis ke server penelitian.
          </p>
        </header>

        {/* Session summary */}
        <div className="flex flex-col gap-3 rounded-lg border border-neutral-700 bg-neutral-900/40 px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-400">
            Ringkasan Sesi
          </h2>
          <dl className="grid grid-cols-[minmax(0,10rem)_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-neutral-500">Participant ID</dt>
            <dd className="break-all font-mono text-neutral-200">
              {session.participantId || "—"}
            </dd>

            <dt className="text-neutral-500">Session ID</dt>
            <dd className="break-all font-mono text-neutral-200">
              {session.sessionId || "—"}
            </dd>

            <dt className="text-neutral-500">Waktu Persetujuan</dt>
            <dd className="text-neutral-200">
              {formatTimestamp(session.consentTimestamp)}
            </dd>

            <dt className="text-neutral-500">Skenario Selesai</dt>
            <dd className="text-neutral-200">
              {completedCount} / 3
            </dd>

            {session.scenarioOrder && (
              <>
                <dt className="text-neutral-500">Urutan Skenario</dt>
                <dd className="font-mono text-neutral-200">
                  {session.scenarioOrder.join(" → ")}
                </dd>
              </>
            )}

            {session.respondent && (
              <>
                <dt className="text-neutral-500">Usia</dt>
                <dd className="text-neutral-200">{session.respondent.age} tahun</dd>

                <dt className="text-neutral-500">Asal Daerah</dt>
                <dd className="text-neutral-200">{session.respondent.region}</dd>
              </>
            )}
          </dl>
        </div>

        {/* No records notice */}
        {noRecords && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-lg border border-amber-900/60 bg-amber-950/30 p-4 text-amber-100/90"
          >
            Tidak ada catatan yang terkumpul. Data tidak akan disimpan ke
            server.
          </p>
        )}

        {/* Save status */}
        {!noRecords && (
          <>
            {saveStatus === "saving" && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 rounded-lg border border-neutral-700 bg-neutral-900/40 px-5 py-4"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-neutral-500 border-t-neutral-200"
                />
                <p className="text-sm text-neutral-300">
                  Menyimpan data ke server…
                </p>
              </div>
            )}

            {saveStatus === "saved" && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col gap-3 rounded-lg border border-emerald-800/60 bg-emerald-950/30 px-5 py-4"
              >
                <p className="font-medium text-emerald-200">
                  ✓ Data berhasil disimpan ke server
                </p>
                {savedPaths.length > 0 && (
                  <ul className="flex flex-col gap-1">
                    {savedPaths.map((p) => (
                      <li
                        key={p}
                        className="font-mono text-sm text-emerald-300"
                      >
                        /data/{p}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {saveStatus === "error" && (
              <div
                role="alert"
                className="flex flex-col gap-4 rounded-lg border border-red-900/60 bg-red-950/40 px-5 py-4"
              >
                <p className="text-red-200">
                  Gagal menyimpan data ke server. Data yang terkumpul tidak
                  berubah — Anda dapat mencoba lagi.
                </p>
                <button
                  type="button"
                  onClick={() => setSaveStatus("idle")}
                  className="inline-flex w-fit items-center rounded-md border border-red-700 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-900/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Coba lagi
                </button>
              </div>
            )}
          </>
        )}

        <p className="text-sm text-neutral-500">
          Semua proses berlangsung sepenuhnya di perangkat ini. Tidak ada video
          atau citra biometrik yang pernah disimpan atau dikirim.
        </p>
      </section>
    </main>
  );
}
