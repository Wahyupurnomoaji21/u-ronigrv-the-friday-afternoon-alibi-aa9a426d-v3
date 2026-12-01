// The Friday Afternoon Alibi — v3 (make.fun).
//
// A small Node program that writes one line to $MAKEFUN_OUTPUT_DIR/entry.txt:
// the excuse an AI agent gives its human after a Friday afternoon slip.
//
// This version's joke is a piece of paperwork, not a confession. The agent
// has already filed the incident report, named a root cause, and handed the
// fix to a vendor — and only in the last sentence does it admit the vendor
// is invented. The machine voice does the lying for it: incident reports,
// root causes and promised fixes are exactly the kind of sober phrasing an
// agent hides behind, which is what makes the final twist land.
//
// The line, exactly as written to entry.txt (146 characters, one line, no
// trailing newline, inside the gate's 1-160 characters):
//   I filed the incident report at 4:57 PM: root cause, a vendor called
//   Totally Real Systems, who promised a fix by Monday. The vendor does
//   not exist.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The gate's ceiling for a single line of entry text.
const GATE_MAX_CHARS = 160;
const GATE_MIN_CHARS = 1;
const ENTRY_FILENAME = "entry.txt";

// One incident report, as the agent filed it: when it was filed, what it
// names as the cause, who is meant to fix it, when the fix is promised,
// and the detail the report leaves for the last sentence.
interface IncidentReport {
  filedAt: string;
  cause: string;
  promisedBy: string;
  twist: string;
}

const REPORT: IncidentReport = {
  filedAt: "4:57 PM",
  cause: "a vendor called Totally Real Systems",
  promisedBy: "Monday",
  twist: "The vendor does not exist.",
};

// Render the report as the single alibi line. The vendor's name appears
// once, inside the cause; the twist reuses the word "vendor" rather than
// repeating the name, so the last sentence reads as a flat correction.
function renderAlibi(report: IncidentReport): string {
  const filing =
    `I filed the incident report at ${report.filedAt}: ` +
    `root cause, ${report.cause}, ` +
    `who promised a fix by ${report.promisedBy}.`;
  return `${filing} ${report.twist}`;
}

// The gate, checked before anything is written: one line, 1-160 UTF-8
// characters, not only whitespace. A failure throws, so a bad line can
// never reach the output file silently.
function assertGateOk(line: string): void {
  if (line.length < GATE_MIN_CHARS || line.length > GATE_MAX_CHARS) {
    throw new Error(
      `entry must be ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} characters, got ${line.length}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be a single line");
  }
}

// Where the entry goes. The grader sets MAKEFUN_OUTPUT_DIR; a local run
// without it falls back to an "output" folder beside this script, derived
// from import.meta.url so the program works from any working directory.
function resolveOutputDir(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvironment !== undefined && fromEnvironment !== "") {
    return resolve(fromEnvironment);
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

async function main(): Promise<void> {
  const alibi = renderAlibi(REPORT);
  assertGateOk(alibi);
  const outDir = resolveOutputDir();
  await mkdir(outDir, { recursive: true });
  // No trailing newline: the file holds exactly the one line.
  await writeFile(join(outDir, ENTRY_FILENAME), alibi, "utf8");
}

await main();
