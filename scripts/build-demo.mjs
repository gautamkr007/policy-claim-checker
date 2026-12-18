import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const root = new URL("../", import.meta.url);
mkdirSync(new URL("docs/", root), { recursive: true });
for (const [source, output] of [
  ["src/checker.ts", "docs/checker.js"],
  ["examples/cases.ts", "docs/cases.js"],
]) {
  const code = readFileSync(new URL(source, root), "utf8");
  writeFileSync(new URL(output, root), "// Generated from " + source + ". Do not edit.\n" + stripTypeScriptTypes(code));
}
