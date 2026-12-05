"use client";

/**
 * `/study` — the entry point for a Study_Session.
 *
 * Flow (phase state machine):
 *  1. consent     → ConsentScreen  →  handleConsent() calls grantConsent(),
 *                                      sets phase="respondent"
 *  2. respondent  → RespondentForm →  handleRespondentSubmit() calls
 *                                      setRespondent(), sets phase="calibration"
 *  3. calibration → CalibrationStep → handleCalibrationComplete() stores the
 *                                      EAR threshold, sets phase="navigating"
 *  4. navigating  → effect pushes to /study/run
 *  (declined)     → show ended-session message, no webcam ever requested
 *
 * The respondent form is inserted between consent and calibration so demographic
 * data is collected after the participant has formally agreed but before any
 * webcam access or cognitive-load measurement begins. The calibration step must
 * still run before getVisionPipeline() is ever called (Scenario C), because
 * getVisionPipeline() caches on first call and must receive the finalised
 * blink threshold.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConsentScreen from "@/app/components/consent/ConsentScreen";
import RespondentForm from "@/app/components/consent/RespondentForm";
import CalibrationStep from "@/app/components/calibration/CalibrationStep";
import { useStudy } from "@/app/components/study/StudyProvider";
import type { CalibrationResult } from "@/lib/vision/calibration";
import type { RespondentData } from "@/lib/harness/respondent";

type StudyPagePhase = "consent" | "respondent" | "calibration" | "navigating";

export default function StudyPage() {
  const router = useRouter();
  const {
    ready,
    consentGranted,
    order,
    error,
    grantConsent,
    setBlinkThreshold,
    setRespondent,
  } = useStudy();
  const [declined, setDeclined] = useState(false);
  const [phase, setPhase] = useState<StudyPagePhase>("consent");

  // Navigate to /study/run once we are in the "navigating" phase and the
  // provider has finished recording consent + order (no error).
  useEffect(() => {
    if (phase === "navigating" && consentGranted && order && !error) {
      router.push("/study/run");
    }
  }, [phase, consentGranted, order, error, router]);

  function handleConsent(timestamp: string): void {
    grantConsent(timestamp);
    setPhase("respondent");
  }

  function handleDecline(): void {
    setDeclined(true);
  }

  function handleRespondentSubmit(data: RespondentData): void {
    setRespondent(data);
    setPhase("calibration");
  }

  function handleCalibrationComplete(result: CalibrationResult): void {
    setBlinkThreshold(result);
    setPhase("navigating");
  }

  // ── Declined ──────────────────────────────────────────────────────────────
  if (declined) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
        <section
          role="status"
          aria-live="polite"
          className="flex flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-8 text-center shadow-lg"
        >
          <h1 className="text-2xl font-semibold text-neutral-100">
            Sesi berakhir
          </h1>
          <p className="text-neutral-300">
            Anda menolak untuk berpartisipasi, sehingga sesi studi telah
            berakhir. Tidak ada akses kamera yang diminta dan tidak ada data
            yang dikumpulkan. Anda dapat menutup tab ini, atau kembali ke awal
            jika Anda berubah pikiran.
          </p>
        </section>
      </main>
    );
  }

  // ── Provider / session-start error ────────────────────────────────────────
  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
        <section
          role="alert"
          className="flex flex-col gap-4 rounded-xl border border-red-900/60 bg-red-950/40 p-8 text-center shadow-lg"
        >
          <h1 className="text-2xl font-semibold text-red-100">
            Tidak dapat memulai studi
          </h1>
          <p className="text-red-100/90">{error}</p>
        </section>
      </main>
    );
  }

  // ── Respondent demographics form ──────────────────────────────────────────
  if (phase === "respondent") {
    return <RespondentForm onSubmit={handleRespondentSubmit} />;
  }

  // ── Calibration step ──────────────────────────────────────────────────────
  if (phase === "calibration") {
    return <CalibrationStep onComplete={handleCalibrationComplete} />;
  }

  // ── Transitioning to /study/run ───────────────────────────────────────────
  if (phase === "navigating") {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6 py-16">
        <section
          role="status"
          aria-live="polite"
          className="flex flex-col gap-3 rounded-xl border border-neutral-800 bg-neutral-950/60 p-8 text-center shadow-lg"
        >
          <h1 className="text-2xl font-semibold text-neutral-100">
            Mempersiapkan studi
          </h1>
          <p className="text-neutral-300">Menyiapkan skenario pertama…</p>
        </section>
      </main>
    );
  }

  // ── Consent screen (default / SSR shell) ─────────────────────────────────
  void ready;
  return <ConsentScreen onConsent={handleConsent} onDecline={handleDecline} />;
}
