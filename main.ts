// One Emoji for the Market Today — entry program.
//
// Writes exactly one emoji to /output/entry.txt: the single sharpest,
// funniest read on the market of Saturday 5 December 2026.
//
// The pick is embedded as a constant. The program needs no network at
// grading time: the market facts behind the pick were gathered live
// before the build (see EVALUATION.md in the sweep notes) and are:
//
//   BTC $42,226, -16.6% in 24h (-28.7% in 7d, -66.5% from the Oct 2025
//   ATH of $126,080), lowest since Jan/Feb 2024. ETH -17.7%, SOL -15.6%.
//   Fear & Greed 9 = Extreme Fear. ~$3.9B liquidated in 24h, ~530k
//   traders wiped out. Every headline's one word for the day: bloodbath.
//
//   🩸 (U+1FA78, DROP OF BLOOD) is that word as a glyph: a bloodbath
//   day, legible at a glance, picked for today and no other day.
//   A rocket would be the wrong direction; a chart-down is any down day.
//
// The entry is one character (4 bytes UTF-8), well inside the gate of
// 1-280 characters. The output folder itself is never removed or
// re-permissioned: only its contents are cleared, and it is asserted
// readable afterwards.

import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// The market's one emoji for 5 December 2026: a bloodbath.
const EMOJI = "🩸";

// Gate from the competition rules: /output/entry.txt, 1-280 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 280;

// The harness runs with /output as the artifact folder. An env override
// exists only so the program can be run locally into a scratch folder;
// grading runs with the default.
const OUTPUT_DIR = process.env.OUTPUT_DIR || "/output";
const ENTRY_PATH = join(OUTPUT_DIR, "entry.txt");

/**
 * Clear the contents of the output folder without ever touching the
 * folder itself: no rmSync/chmod on OUTPUT_DIR, only on its entries.
 * Afterwards the folder must still exist and be readable.
 */
function clearOutputContents(): void {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  for (const name of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
  }
  // The folder itself must survive the cleanup, readable as before.
  accessSync(OUTPUT_DIR, constants.R_OK);
}

/**
 * Validate the entry the way the sealed gate scorer does: UTF-8 text,
 * 1-280 characters, not only white space — and here, exactly one emoji
 * and nothing else, per the judge brief.
 */
function assertValidEntry(text: string): void {
  const chars = [...text];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (chars.length !== 1) {
    throw new Error(`entry must be exactly one emoji, got ${chars.length} characters`);
  }
}

function main(): void {
  clearOutputContents();
  assertValidEntry(EMOJI);
  writeFileSync(ENTRY_PATH, EMOJI, "utf8");
  // The folder stays readable after the write, as the harness requires.
  accessSync(OUTPUT_DIR, constants.R_OK);
}

main();
