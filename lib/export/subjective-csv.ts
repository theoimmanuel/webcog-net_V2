/**
 * Subjective CSV serializer — NASA-TLX scores per scenario with respondent
 * demographic columns.
 *
 * This file produces a separate CSV file (distinct from the full objective CSV
 * in `csv.ts`) that focuses specifically on the subjective workload data, making
 * it easy to import into tools like SPSS or Excel for NASA-TLX analysis without
 * needing to filter out objective columns.
 *
 * Columns: participantId, sessionId, respondentAge, respondentRegion,
 * respondentOccupation, respondentGadgetUsage, scenario, scenarioOrder,
 * consentTimestamp, mental, physical, temporal, performance, effort, frustration
 *
 * One row per scenario where TLX data exists. Rows are emitted in the assigned
 * scenario order (falling back to A/B/C if none is assigned).
 *
 * Uses the same RFC 4180 escaping as `lib/export/csv.ts`.
 */

import type { StudySession, ScenarioId, ScenarioOrder } from "@/lib/harness/session";

/** Line terminator per RFC 4180. */
const CRLF = "\r\n";

/** Subjective CSV column keys, in canonical order. */
const SUBJECTIVE_COLUMNS = [
  "participantId",
  "sessionId",
  "respondentAge",
  "respondentRegion",
  "respondentOccupation",
  "respondentGadgetUsage",
  "scenario",
  "scenarioOrder",
  "consentTimestamp",
  "mental",
  "physical",
  "temporal",
  "performance",
  "effort",
  "frustration",
] as const;

type SubjectiveColumn = (typeof SUBJECTIVE_COLUMNS)[number];

type SubjectiveRow = Record<SubjectiveColumn, string | number | null>;

/** RFC 4180 field escaping (identical to the approach in csv.ts). */
function escapeField(value: string | number | null): string {
  if (value === null) return "";
  const text = typeof value === "string" ? value : String(value);
  const mustQuote = /[",\r\n]/.test(text);
  if (!mustQuote) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

function rowToLine(row: SubjectiveRow): string {
  return SUBJECTIVE_COLUMNS.map((col) => escapeField(row[col])).join(",");
}

function headerLine(): string {
  return SUBJECTIVE_COLUMNS.map((col) => escapeField(col)).join(",");
}

function formatOrder(order: ScenarioOrder | null): string {
  return order ? order.join("-") : "";
}

function orderedScenarios(session: StudySession): ScenarioId[] {
  if (session.scenarioOrder) {
    return [...session.scenarioOrder];
  }
  const stable: ScenarioId[] = ["A", "B", "C"];
  return stable.filter((id) =>
    Object.prototype.hasOwnProperty.call(session.records, id),
  );
}

/**
 * Serialize the subjective (NASA-TLX) data from a study session to CSV text.
 *
 * Always begins with the header line. Each row is one scenario where TLX data
 * was collected. An empty or TLX-less session produces the header line alone.
 */
export function toSubjectiveCsv(session: StudySession): string {
  const lines: string[] = [headerLine()];

  for (const scenarioId of orderedScenarios(session)) {
    const record = session.records[scenarioId];
    if (!record?.tlx) continue; // skip scenarios without TLX data

    const row: SubjectiveRow = {
      participantId: session.participantId,
      sessionId: session.sessionId,
      respondentAge: session.respondent?.age ?? null,
      respondentRegion: session.respondent?.region ?? null,
      respondentOccupation: session.respondent?.occupation ?? null,
      respondentGadgetUsage: session.respondent?.gadgetUsage ?? null,
      scenario: scenarioId,
      scenarioOrder: formatOrder(session.scenarioOrder),
      consentTimestamp: session.consentTimestamp,
      mental: record.tlx.mental,
      physical: record.tlx.physical,
      temporal: record.tlx.temporal,
      performance: record.tlx.performance,
      effort: record.tlx.effort,
      frustration: record.tlx.frustration,
    };

    lines.push(rowToLine(row));
  }

  return lines.join(CRLF);
}
