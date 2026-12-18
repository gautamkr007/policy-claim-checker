import { checkAnswer } from "./checker.js";
import { cases } from "./cases.js";

const reference = document.querySelector("#reference");
const answer = document.querySelector("#answer");
const examples = document.querySelector("#examples");
const overall = document.querySelector("#overall");
const summary = document.querySelector("#summary");
const claims = document.querySelector("#claims");

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function reset(message = "Check an answer to see its verdicts.") {
  overall.className = "status";
  overall.textContent = "Ready";
  summary.textContent = message;
  claims.replaceChildren();
}

function render(result) {
  overall.className = "status " + result.verdict;
  overall.textContent = ({supported:"Supported",unsupported:"Unsupported",mixed:"Mixed",no_claims:"No claims"})[result.verdict];
  const supported = result.claims.filter(c => c.verdict === "supported").length;
  summary.textContent = result.claims.length + " claims · " + supported + " supported · " + (result.claims.length - supported) + " unsupported";
  claims.replaceChildren();
  for (const claim of result.claims) {
    const card = element("article", "claim", "");
    card.append(element("span", "status " + claim.verdict, claim.verdict === "supported" ? "Supported" : "Unsupported"),
      element("p", "statement", claim.claim));
    const details = element("div", "evidence", "");
    details.append(element("strong", "", claim.evidence ? "Matching reference" : claim.closestReference ? "Closest reference (not evidence of support)" : "Evidence"));
    details.append(document.createTextNode(claim.evidence || claim.closestReference || "No matching reference found."));
    card.append(details);
    claims.append(card);
  }
}

function loadExample() {
  if (examples.value === "custom") return;
  const example = cases[Number(examples.value)];
  reference.value = example.reference;
  answer.value = example.answer;
  render(checkAnswer(reference.value, answer.value));
}

examples.addEventListener("change", loadExample);
for (const field of [reference, answer]) field.addEventListener("input", () => {
  examples.value = "custom";
  reset("Input changed. Check the answer to refresh the results.");
});
document.querySelector("#checker").addEventListener("submit", (event) => {
  event.preventDefault();
  render(checkAnswer(reference.value, answer.value));
});
document.querySelector("#clear").addEventListener("click", () => {
  reference.value = answer.value = "";
  examples.value = "custom";
  reset();
  reference.focus();
});
loadExample();
