// Generated from examples/cases.ts. Do not edit.
const reference = [
  "Unopened items may be returned within 30 days of delivery.",
  "Refunds are issued to the original payment method.",
  "Shipping fees are not refundable.",
  "Customers cannot return personalized items.",
].join(" ");

export const cases = [
  {
    name: "Fully supported",
    reference,
    answer: "According to the policy, unopened items may be returned within 30 days of delivery. Customers can't return personalized items.",
    expected: ["supported", "supported"],
    overall: "supported",
  },
  {
    name: "Unsupported",
    reference,
    answer: "Customers receive a free replacement with every return.",
    expected: ["unsupported"],
    overall: "unsupported",
  },
  {
    name: "Mixed",
    reference,
    answer: "Refunds are issued to the original payment method. Unopened items may be returned within 60 days of delivery.",
    expected: ["supported", "unsupported"],
    overall: "mixed",
  },
]         ;
