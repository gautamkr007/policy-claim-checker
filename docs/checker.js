// Generated from src/checker.ts. Do not edit.
                                                  

                           
                
                   
                          
                                  
  

                           
                                                               
                        
  

const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

/** Sentence-level claims; explicit list items also count as separate claims. */
export function splitClaims(text        )           {
  // Keep contiguous prose together so a wrapped line isn't a new claim.
  const blocks = text.trim().split(/\n\s*\n|\n(?=\s*(?:[-*•]|\d+[.)])\s+)/u);
  return blocks.flatMap((block) =>
    [...segmenter.segment(block.replace(/^\s*(?:[-*•]|\d+[.)])\s+/u, "").replace(/\s+/g, " "))]
      .map(({ segment }) => segment.trim().replace(/\s+/g, " "))
      .filter(Boolean),
  );
}

/** Normalize surface forms without removing conditions, negations or quantities. */
function normalize(text        )         {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\b(shoul|woul|coul)dn't\b/g, "$1d not")
    .replace(/\b(is|are|was|were|do|does|did|has|have|had|must)n't\b/g, "$1 not")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!]$/u, "");
}

function normalizeClaim(text        )         {
  return normalize(text).replace(/^according to the policy,\s+/u, "");
}

const stopWords = new Set(["a", "an", "the", "of", "to", "in", "on", "for", "and", "is", "are", "be", "by"]);

function tokens(text        )              {
  return new Set((normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => !stopWords.has(word)));
}

/** Overlap is for surfacing a possible comparison, never for deciding support. */
function closestReference(claim        , reference          )                {
  const query = tokens(claim);
  let bestScore = 0;
  let best                = null;
  for (const sentence of reference) {
    const candidate = tokens(sentence);
    const shared = [...query].filter((word) => candidate.has(word)).length;
    const union = new Set([...query, ...candidate]).size;
    const score = union ? shared / union : 0;
    if (shared >= 2 && score > bestScore) {
      bestScore = score;
      best = sentence;
    }
  }
  return best;
}

export function checkAnswer(referenceText        , answerText        )              {
  const reference = splitClaims(referenceText);
  const normalized = new Map                ();
  for (const sentence of reference) {
    if (!normalized.has(normalize(sentence))) normalized.set(normalize(sentence), sentence);
  }

  const claims                = splitClaims(answerText).map((claim) => {
    const evidence = normalized.get(normalizeClaim(claim)) ?? null;
    return {
      claim,
      verdict: evidence ? "supported" : "unsupported",
      evidence,
      closestReference: evidence ? null : closestReference(claim, reference),
    };
  });

  const supported = claims.filter((claim) => claim.verdict === "supported").length;
  const verdict = claims.length === 0 ? "no_claims"
    : supported === claims.length ? "supported"
    : supported === 0 ? "unsupported"
    : "mixed";
  return { verdict, claims };
}
