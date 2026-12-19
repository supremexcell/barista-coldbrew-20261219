import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RECIPE =
  "80g coffee coarse 1mm, raw sugar +640g water 1:8 in jar. Bloom 80g at 93C 45s, add 560g cold. Steep 16h fridge, paper-filter. Serve 1:1 (=1:16). Secret: 0.5g salt cuts bitterness.";

const MAX_RECIPE_CHARS = 180;

const checks = {
  lengthInRange: (text: string): boolean => {
    const count = [...text].length;
    return count >= 1 && count <= MAX_RECIPE_CHARS;
  },
  hasNonWhitespace: (text: string): boolean => text.trim().length > 0,
  utf8RoundTrip: (text: string): boolean =>
    Buffer.from(text, "utf-8").toString("utf-8") === text,
  mentionsRatioAndSteepTime: (text: string): boolean =>
    /\d+:\d+/.test(text) && /\b\d+h\b/.test(text),
} as const;

const charCount = [...RECIPE].length;
if (!checks.lengthInRange(RECIPE)) {
  throw new Error(`Recipe must be 1-180 characters, got ${charCount}`);
}
if (!checks.hasNonWhitespace(RECIPE)) {
  throw new Error("Recipe must not be only white space");
}
if (!checks.utf8RoundTrip(RECIPE)) {
  throw new Error("Recipe failed UTF-8 round-trip validation");
}
if (!checks.mentionsRatioAndSteepTime(RECIPE)) {
  throw new Error("Recipe must mention a ratio and a steep time in hours");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryDir = dirname(fileURLToPath(import.meta.url));
void entryDir;

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, RECIPE, {
  encoding: "utf-8",
  mode: 0o644,
});
chmodSync(entryPath, 0o644);
