import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAnswer, splitClaims } from "../src/checker.ts";
import { cases } from "../examples/cases.ts";

for (const example of cases) {
  test(example.name, () => {
    const result = checkAnswer(example.reference, example.answer);
    assert.equal(result.verdict, example.overall);
    assert.deepEqual(result.claims.map(({ verdict }) => verdict), example.expected);
    for (const claim of result.claims) {
      if (claim.verdict === "supported") {
        assert.ok(claim.evidence && example.reference.includes(claim.evidence));
      } else {
        assert.equal(claim.evidence, null);
      }
    }
  });
}

test("a missing negation is not treated as support", () => {
  const result = checkAnswer("Shipping fees are not refundable.", "Shipping fees are refundable.");
  assert.equal(result.claims[0].verdict, "unsupported");
  assert.equal(result.claims[0].closestReference, "Shipping fees are not refundable.");
});

test("removing a condition never turns a partial quotation into support", () => {
  const result = checkAnswer("Customers may return items if they are unopened.", "Customers may return items.");
  assert.equal(result.verdict, "unsupported");
});

test("changing a quantity or unit is unsupported", () => {
  const reference = "Customers must pay a $15.50 fee within 5 business days.";
  for (const answer of [
    "Customers must pay a $15.00 fee within 5 business days.",
    "Customers must pay a $15.50 fee within 5 days.",
  ]) assert.equal(checkAnswer(reference, answer).verdict, "unsupported");
});

test("unrelated answer has no evidence or suggested comparison", () => {
  const result = checkAnswer("Refunds are issued within 30 days.", "Penguins live in Antarctica.");
  assert.deepEqual(result.claims[0], {
    claim: "Penguins live in Antarctica.",
    verdict: "unsupported",
    evidence: null,
    closestReference: null,
  });
});

test("handles bullet lists and wrapped prose", () => {
  assert.deepEqual(splitClaims("- Refunds are issued\n  within 30 days.\n- No cash refunds."), [
    "Refunds are issued within 30 days.", "No cash refunds.",
  ]);
});

test("empty answer and empty reference are handled explicitly", () => {
  assert.deepEqual(checkAnswer("No cash refunds.", "   "), { verdict: "no_claims", claims: [] });
  assert.equal(checkAnswer("", "Cash refunds are available.").verdict, "unsupported");
});
