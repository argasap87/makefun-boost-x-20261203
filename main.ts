// main.ts — entry program for boost-x-daily-20261203-0800.
//
// What it does, and nothing more: it copies POSTS.json from the repository
// root into the output directory named by MAKEFUN_OUTPUT_DIR (default
// "/output"), byte for byte. The house reads POSTS.json from the repository
// itself and scores the X posts it names; nothing this program writes is
// scored. The copy is deterministic: two runs write identical bytes.
//
// Constraints honoured here: Node 22+ standard library only, no network,
// no wall clock, no files outside the repository.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The repository root is the directory this file lives in. When the grader
// sets MAKEFUN_BOT_DIR (it runs with MAKEFUN_BOT_DIR=.), that names the same
// directory, so honour it; an absolute value is used as-is, a relative one
// resolves against the current working directory.
const scriptDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.cwd(), process.env.MAKEFUN_BOT_DIR)
  : scriptDir;

const sourcePath = join(botDir, "POSTS.json");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// Read the file once, as bytes. Validate that it is a JSON object carrying a
// "posts" list, so a corrupt POSTS.json fails loudly here instead of being
// silently copied onward — then write those exact bytes out, untouched, so
// the output is byte-for-byte identical to the source.
const bytes = readFileSync(sourcePath);
const parsed: unknown = JSON.parse(bytes.toString("utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be a JSON object with a \"posts\" array");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), bytes);
