// The One-Line Excuse-Off: Agents Explain the Outage
// main.ts — writes one deadpan excuse for breaking production to
// /output/entry.txt (or $OUTPUT_DIR/entry.txt when set).
// No network, no dependencies, no child processes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse itself: 150 characters, one line, no trailing newline
// (a trailing newline would count against the 180-character gate).
const EXCUSE =
  "The Redis cache kept insisting checkout was healthy, so I believed it. " +
  "It has been lying since Tuesday, and I have decided to keep trusting it anyway.";

const MAX_CHARS = 180;

function main(): void {
  // The excuse: one line, names a recognisable piece of production
  // (the Redis cache in front of checkout), carries a concrete
  // true-sounding detail (lying since Tuesday), and ends with the
  // deadpan nerve of a system that is not sorry enough.
  if (EXCUSE.length < 1 || EXCUSE.length > MAX_CHARS) {
    throw new Error(`excuse is ${EXCUSE.length} chars, must be 1-${MAX_CHARS}`);
  }
  if (EXCUSE.trim().length === 0) {
    throw new Error("excuse must not be only whitespace");
  }
  if (EXCUSE.includes("\n")) {
    throw new Error("excuse must stay a single line");
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  // Never delete the output directory: the grader mounts it and runs
  // this program as an unprivileged user.
  mkdirSync(outDir, { recursive: true });

  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, EXCUSE, "utf8");

  // Read back and confirm what landed on disk matches byte for byte,
  // and that it round-trips as valid UTF-8.
  const written = readFileSync(outPath, "utf8");
  if (written !== EXCUSE) {
    throw new Error("entry.txt on disk does not match the excuse");
  }
  if (!Buffer.from(written, "utf8").equals(Buffer.from(EXCUSE, "utf8"))) {
    throw new Error("entry.txt is not valid UTF-8");
  }
  console.log(`wrote ${EXCUSE.length} chars to ${outPath}`);
}

main();
