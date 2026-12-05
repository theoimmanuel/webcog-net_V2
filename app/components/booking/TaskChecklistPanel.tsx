"use client";

/**
 * TaskChecklistPanel — fixed bottom-left task-progress panel for the shared
 * Booking_Task.
 *
 * Shows all 6 booking steps as a collapsible checklist. Each item displays:
 *   ○  — pending (not yet reached)
 *   →  — active (current step, blue)
 *   ✓  — done (completed, green)
 *
 * Initially expanded. Uses Tailwind only; fixed positioning so it stays visible
 * as the participant scrolls through long scenarios.
 */

import { useState } from "react";
import type { BookingStep } from "@/app/components/booking/BookingTask";

interface ChecklistItem {
  step: BookingStep;
  label: string;
}

const ITEMS: readonly ChecklistItem[] = [
  { step: "search",       label: "Cari Penerbangan" },
  { step: "list",         label: "Pilih Penerbangan" },
  { step: "seat",         label: "Pilih Kursi" },
  { step: "form",         label: "Data Penumpang" },
  { step: "summary",      label: "Ringkasan & Bayar" },
  { step: "confirmation", label: "Konfirmasi" },
];

export interface TaskChecklistPanelProps {
  currentStep: BookingStep;
  completedSteps: BookingStep[];
}

export default function TaskChecklistPanel({
  currentStep,
  completedSteps,
}: TaskChecklistPanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Progres tugas"
      className="fixed bottom-6 left-6 z-50 w-64 overflow-hidden rounded-lg border border-neutral-700 bg-neutral-950 shadow-xl"
    >
      {/* Header */}
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-controls="checklist-body"
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-between border-b border-neutral-700 bg-neutral-900 px-4 py-2.5 text-left text-sm font-semibold text-neutral-100 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-500"
      >
        <span>✈ Task Progress</span>
        <span aria-hidden="true" className="text-neutral-400">
          {collapsed ? "▲" : "▼"}
        </span>
      </button>

      {/* Collapsible body */}
      {!collapsed && (
        <ul id="checklist-body" className="py-1">
          {ITEMS.map(({ step, label }) => {
            const isDone = completedSteps.includes(step);
            const isActive = currentStep === step && !isDone;

            const icon = isDone ? "✓" : isActive ? "→" : "○";
            const itemClass = isDone
              ? "text-emerald-400"
              : isActive
                ? "font-semibold text-blue-400"
                : "text-neutral-500";
            const iconClass = isDone
              ? "text-emerald-400"
              : isActive
                ? "text-blue-400"
                : "text-neutral-600";

            return (
              <li
                key={step}
                className={`flex items-center gap-3 px-4 py-1.5 text-sm ${itemClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`w-3 shrink-0 text-center font-bold ${iconClass}`}
                >
                  {icon}
                </span>
                {label}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
