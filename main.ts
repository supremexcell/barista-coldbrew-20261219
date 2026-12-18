import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RECIPE =
  "80g coffee, coarse as raw sugar, + 640g 20°C water (1:8) in a jar. Stir 10s, steep 16h, strain gently. Dilute 1:1 with cold water over ice. Secret: 0.5g salt cuts bitterness.";

const checks = {
  lengthInRange: (text: string): boolean => {
    const count = [...text].length;
    return count >= 1 && count <= 180;
  },
  hasNonWhitespace: (text: string): boolean => text.trim().length > 0,
  utf8RoundTrip: (text: string): boolean =>
    Buffer.from(text, "utf-8").toString("utf-8") === text,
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
