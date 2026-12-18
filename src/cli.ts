import { readFileSync } from "node:fs";
import { checkAnswer } from "./checker.ts";
import { cases } from "../examples/cases.ts";

const args = process.argv.slice(2);

try {
  if (args.length === 0) {
    console.log(JSON.stringify(cases.map((example) => ({
      example: example.name,
      ...checkAnswer(example.reference, example.answer),
    })), null, 2));
  } else if (args.length === 2 && !args.some((arg) => arg.startsWith("--"))) {
    const [referencePath, answerPath] = args;
    console.log(JSON.stringify(checkAnswer(readFileSync(referencePath, "utf8"), readFileSync(answerPath, "utf8")), null, 2));
  } else if (args.length === 1 && args[0] === "--help") {
    console.log("npm start                         Run three built-in examples\nnpm start -- reference.txt answer.txt  Check your own text files");
  } else {
    throw new Error("Usage: npm start -- <reference-file> <answer-file>");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
