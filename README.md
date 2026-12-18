# Policy Claim Checker

A small, dependency-free TypeScript CLI and function that checks whether statements in an AI answer have direct textual support in a reference policy.

## Run

Requires Node.js 22.18+ (native TypeScript support). No API keys, package installation, model downloads, or network calls are needed.

```sh
npm start
```

This runs the three original example cases: supported, unsupported, and mixed.

Check your own two text files:

```sh
npm start -- examples/reference.txt examples/answer.txt
```

Run tests:

```sh
npm test
```

## Example

Reference: "Unopened items may be returned within 30 days of delivery. Refunds are issued to the original payment method."

Answer: "Refunds are issued to the original payment method. Unopened items may be returned within 60 days of delivery."

| Claim | Verdict | Evidence |
| --- | --- | --- |
| Refunds are issued to the original payment method. | supported | Exact matching reference sentence |
| Unopened items may be returned within 60 days of delivery. | unsupported | None; the closest reference says 30 days |

Overall: `mixed`.

## How it works

1. Segment the reference and answer into sentences and explicit list items.
2. Normalize capitalization, whitespace, terminal punctuation, and a limited set of contractions. Allow a leading "According to the policy," in the answer.
3. Mark each claim as supported only if it matches an entire normalized reference sentence. Keep its original evidence. Otherwise mark it unsupported and, when useful, include the closest reference sentence based on token overlap for human review.
4. Aggregate the claims into an overall supported, unsupported, mixed, or no_claims verdict.

The function is exported as `checkAnswer(referenceText, answerText)` from `src/checker.ts`. It returns an object with `verdict` and `claims`. Each claim has its original text, verdict, evidence, and an optional closest reference. A closest reference is **not** evidence of support.

## Trade-offs and limitations

I chose conservative whole-sentence matching rather than letting high word overlap decide support. For example, a fabricated 60-day deadline looks very similar to a 30-day policy. Removing a condition or negation can likewise change the meaning of a sentence entirely.

This favors fewer false positives over recall: supported paraphrases such as "Refunds go back to the card you paid with" may be flagged as unsupported. Unsupported means the checker could not establish direct support, not that the claim is necessarily false. Sentence boundaries are only an approximation of individual atomic claims; compound statements, questions, quotations, cross-sentence exceptions, and conflicting policies are not reliably resolved. The checker does not look for omissions. Normalization can also lose meaningful capitalization in rare cases.

**What I would change next:** add a separate entailment check for paraphrases, with an explicit uncertain verdict when evidence is ambiguous. I would evaluate it against a labeled set of real policy examples, especially cases where quantities, negation, and exceptions change. I would keep the quoted evidence requirement.

## Project structure

- `src/checker.ts` — pure checking function and types
- `src/cli.ts` — built-in demo and custom-file interface
- `examples/` — three original examples and sample text files
- `test/checker.test.ts` — tests for the examples and important failure cases
