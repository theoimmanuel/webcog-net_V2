/**
 * POST /api/save-data
 *
 * Receives the completed study session's CSV serializations and writes them to
 * the `/data` directory on the server filesystem. Two files are written:
 *
 *   /data/objective-{sessionId}.csv  — full objective data (toCsv output)
 *   /data/subjective-{sessionId}.csv — NASA-TLX subjective data
 *
 * The `/data` directory is created with `mkdir({ recursive: true })` if it
 * doesn't exist, so the server never needs manual setup.
 *
 * Security:
 *   - sessionId is sanitized to `[a-zA-Z0-9\-_]` only before being used as a
 *     filename component, preventing path-traversal attacks.
 *   - All three fields (sessionId, objectiveCsv, subjectiveCsv) must be
 *     non-empty strings; missing or wrong-typed fields return 400.
 *   - File writes happen with `writeFile` (not append), so each session always
 *     results in exactly one file per type, overwriting any prior partial write.
 *
 * Response body shape:
 *   { ok: true,  paths: ["objective-X.csv", "subjective-X.csv"] }
 *   { ok: false, error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json(
        { ok: false, error: "Request body must be a JSON object." },
        { status: 400 },
      );
    }

    const { sessionId, objectiveCsv, subjectiveCsv } = body as Record<
      string,
      unknown
    >;

    if (
      typeof sessionId !== "string" ||
      sessionId.trim() === "" ||
      typeof objectiveCsv !== "string" ||
      objectiveCsv.trim() === "" ||
      typeof subjectiveCsv !== "string" ||
      subjectiveCsv.trim() === ""
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Invalid request: sessionId, objectiveCsv, and subjectiveCsv must be non-empty strings.",
        },
        { status: 400 },
      );
    }

    // Sanitize sessionId: keep only alphanumeric characters, hyphens, and
    // underscores to prevent any path-traversal via the filename.
    const safeId = sessionId.replace(/[^a-zA-Z0-9\-_]/g, "");
    if (safeId.length === 0) {
      return NextResponse.json(
        { ok: false, error: "sessionId contains no valid characters after sanitization." },
        { status: 400 },
      );
    }

    // Resolve the /data directory relative to the Next.js project root.
    const dataDir = path.join(process.cwd(), "data");
    await fs.mkdir(dataDir, { recursive: true });

    const objectiveFilename = `objective-${safeId}.csv`;
    const subjectiveFilename = `subjective-${safeId}.csv`;
    const objectivePath = path.join(dataDir, objectiveFilename);
    const subjectivePath = path.join(dataDir, subjectiveFilename);

    await Promise.all([
      fs.writeFile(objectivePath, objectiveCsv, "utf-8"),
      fs.writeFile(subjectivePath, subjectiveCsv, "utf-8"),
    ]);

    return NextResponse.json({
      ok: true,
      paths: [objectiveFilename, subjectiveFilename],
    });
  } catch (err) {
    console.error("[POST /api/save-data]", err);
    return NextResponse.json(
      { ok: false, error: "Failed to write data files. See server log for details." },
      { status: 500 },
    );
  }
}
