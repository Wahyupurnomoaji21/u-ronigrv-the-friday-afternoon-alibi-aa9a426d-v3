// Friday Afternoon Alibi — v3 (make.fun), restructured.
//
// The program writes exactly one line to $MAKEFUN_OUTPUT_DIR/entry.txt:
// the excuse an AI agent files after a Friday afternoon slip. The joke is
// paperwork, not confession: the agent files an incident report, names a
// root cause, and hands the fix to a vendor — then admits, in the last
// sentence, that the vendor is invented. Sober phrasing does the lying.
//
// Entry line, byte-identical in the output file (146 characters, one line,
// no trailing newline, inside the 1-160 character gate):
//   I filed the incident report at 4:57 PM: root cause, a vendor called
//   Totally Real Systems, who promised a fix by Monday. The vendor does
//   not exist.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_FILE = "entry.txt";
const MIN_LENGTH = 1;
const MAX_LENGTH = 160;

// The alibi, kept as four fragments instead of one literal so the build
// step reads as the report itself: filing, cause, promise, correction.
// Joined with single spaces they reproduce the entry line exactly.
const ALIBI_FRAGMENTS = [
  "I filed the incident report at 4:57 PM:",
  "root cause, a vendor called Totally Real Systems,",
  "who promised a fix by Monday.",
  "The vendor does not exist.",
] as const;

function buildEntryLine(): string {
  return ALIBI_FRAGMENTS.join(" ");
}

// Collect every gate problem instead of throwing on the first one, so a
// bad line reports the full reason it was rejected.
function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (line.length < MIN_LENGTH || line.length > MAX_LENGTH) {
    problems.push(
      `length ${line.length} is outside ${MIN_LENGTH}-${MAX_LENGTH} characters`,
    );
  }
  if (line.trim().length === 0) {
    problems.push("line is blank or only whitespace");
  }
  if (line.includes("\r") || line.includes("\n")) {
    problems.push("line must not contain a line break");
  }
  return problems;
}

function checkGate(line: string): void {
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry failed the gate: ${problems.join("; ")}`);
  }
}

// The grader sets MAKEFUN_OUTPUT_DIR. Without it, fall back to an
// "output" folder next to this script, located through import.meta.url
// so the program works from any working directory.
function locateOutputDir(): string {
  const configured = process.env.MAKEFUN_OUTPUT_DIR;
  if (configured !== undefined && configured.trim() !== "") {
    return resolve(configured);
  }
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  return join(scriptDir, "output");
}

async function writeEntry(line: string, outDir: string): Promise<void> {
  await mkdir(outDir, { recursive: true });
  // Written as-is: no trailing newline, the file holds exactly one line.
  await writeFile(join(outDir, OUTPUT_FILE), line, "utf8");
}

async function run(): Promise<void> {
  const line = buildEntryLine();
  checkGate(line);
  await writeEntry(line, locateOutputDir());
}

// A failed gate or write must fail loudly, never silently succeed.
await run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
