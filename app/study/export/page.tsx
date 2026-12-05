"use client";

/**
 * `/study/export` — passes the live StudySession from the StudyProvider into
 * ExportScreen so the auto-save uses in-memory data rather than the
 * sessionStorage mirror.
 */

import ExportScreen from "@/app/components/export/ExportScreen";
import { useStudy } from "@/app/components/study/StudyProvider";

export default function StudyExportPage() {
  const { session } = useStudy();
  return <ExportScreen session={session ?? undefined} />;
}
