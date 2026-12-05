/**
 * Respondent demographic data collected before the study begins.
 *
 * Data is gathered once — after consent, before calibration — and stored in the
 * {@link StudySession} so it can be included in every exported CSV row for
 * demographic analysis. All fields are required; collection is gated by the
 * participant's consent (enforced by {@link SessionStore}).
 */

/** Average daily gadget-usage categories shown to the participant. */
export type GadgetUsageCategory =
  | "<1 jam"
  | "1–3 jam"
  | "3–5 jam"
  | "5–8 jam"
  | ">8 jam";

/** Ordered list of gadget-usage options (the order matches the select element). */
export const GADGET_USAGE_OPTIONS: readonly GadgetUsageCategory[] = [
  "<1 jam",
  "1–3 jam",
  "3–5 jam",
  "5–8 jam",
  ">8 jam",
];

/**
 * Demographic data for a single study participant.
 * All fields are required and collected via {@link RespondentForm}.
 */
export interface RespondentData {
  /** Age in years, integer in [15, 80]. */
  age: number;
  /** Province or region of origin, free text. */
  region: string;
  /** Current occupation or role, free text. */
  occupation: string;
  /** Self-reported average daily gadget usage. */
  gadgetUsage: GadgetUsageCategory;
}
