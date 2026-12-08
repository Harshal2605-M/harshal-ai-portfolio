import { buildPortfolioRagChunks, type RagDocumentChunk } from './documents';
import type { RetrievedRagChunk } from './qdrant';
import type { QueryPlan } from './queryPrep';

export const PORTFOLIO_CHUNKS: RagDocumentChunk[] = buildPortfolioRagChunks();

export const STOP_WORDS = new Set([
  'harshal',
  'mahajan',
  'his',
  'him',
  'he',
  'the',
  'a',
  'an',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'what',
  'which',
  'who',
  'where',
  'when',
  'why',
  'how',
  'tell',
  'me',
  'about',
  'give',
  'does',
  'do',
  'did',
  'has',
  'have',
  'had',
  'in',
  'on',
  'of',
  'for',
  'to',
  'and',
  'or',
  'with',
  'from',
  'by',
  'that',
  'this',
  'it',
  'its',
  'their',
  'they',
  'so',
  'far',
]);

// High-precision domain typo/compound normalizations before tokenization.
const TYPO_PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bml\s*pl[oi]t\b/gi, 'mlpilot'],
  [/\bml\s+pilot\b/gi, 'mlpilot'],
  [/\bbask[et]*\s*lan[e]?\b/gi, 'basket lane'],
  [/\bpow[e]?r\s*bi\b/gi, 'power bi'],
  [/\blang\s*gr[ao]?ph\b/gi, 'langgraph'],
  [/\blang\s*ch[ai]+n\b/gi, 'langchain'],
  [/\bcl[ou]+d+in+t+e+ch\b/gi, 'cloudinntech'],
  [/\binf[o0]s[iy]s\b/gi, 'infosys'],
  [/\bstck\b/gi, 'stack'],
  [/\btch\b/gi, 'tech'],
  [/\bproj[ec]+ts?\b/gi, 'project'],
  [/\binternsh[ip]*s?\b/gi, 'internship'],
  [/\bcertif[ica]+t[es]*\b/gi, 'certification'],
  [/\barch[it]+ect[ure]*\b/gi, 'architecture'],
  [/\bdatabr[ic]+ks\b/gi, 'databricks'],
  [/\bsnowfl[ak]+e?\b/gi, 'snowflake'],
  [/\bqdr[an]+t\b/gi, 'qdrant'],
  [/\bgem[in]+i\b/gi, 'gemini'],
  [/\bagntic\b/gi, 'agentic'],
  [/\brg\b/gi, 'rag'],
];

export interface LexicalScoredChunk {
  chunk: RetrievedRagChunk;
  rawScore: number;
  matchedExactEntity: boolean;
}

export function normalizeQueryForLexical(text: string): string {
  let normalized = text.toLowerCase();
  for (const [pattern, replacement] of TYPO_PHRASE_REPLACEMENTS) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized;
}

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function tokenizeToSet(text: string): Set<string> {
  return new Set(tokenize(text));
}

/**
 * Optimal string alignment (bounded Damerau-Levenshtein) distance with early exit.
 */
function boundedEditDistance(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );

  for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
  for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }

  return dp[lenA][lenB];
}

function hasFuzzyTokenMatch(queryToken: string, vocabSet: Set<string>): boolean {
  if (vocabSet.has(queryToken)) return false; // handled by exact match
  if (queryToken.length < 4) return false;
  const maxDist = queryToken.length >= 7 ? 2 : 1;

  for (const vocabToken of vocabSet) {
    if (vocabToken.length < 4) continue;
    if (Math.abs(vocabToken.length - queryToken.length) > maxDist) continue;
    // Allow prefix match for truncated stems (e.g. "certif" -> "certifications")
    if (queryToken.length >= 5 && vocabToken.startsWith(queryToken)) {
      return true;
    }
    if (boundedEditDistance(queryToken, vocabToken, maxDist) <= maxDist) {
      return true;
    }
  }
  return false;
}

function toRetrievedChunk(chunk: RagDocumentChunk, score: number): RetrievedRagChunk {
  return {
    document_id: chunk.document_id,
    title: chunk.title,
    category: chunk.category,
    project_number: chunk.project_number,
    source_file: chunk.source_file,
    status: chunk.status,
    last_updated: chunk.last_updated,
    chunk_index: chunk.chunk_index,
    total_chunks: chunk.total_chunks,
    content: chunk.content,
    score: Number(score.toFixed(3)),
  };
}

interface ChunkVocabEntry {
  chunk: RagDocumentChunk;
  titleTokens: Set<string>;
  keywordTokens: Set<string>;
  contentTokens: Set<string>;
  normalizedLowerTitle: string;
}

const CHUNK_VOCAB: ChunkVocabEntry[] = PORTFOLIO_CHUNKS.map((chunk) => {
  const kwTokens = new Set<string>();
  for (const kw of chunk.keywords) {
    for (const tok of tokenize(kw)) {
      kwTokens.add(tok);
    }
  }
  return {
    chunk,
    titleTokens: new Set(tokenize(chunk.title)),
    keywordTokens: kwTokens,
    contentTokens: new Set(tokenize(`${chunk.title} ${chunk.content}`)),
    normalizedLowerTitle: chunk.title.toLowerCase(),
  };
});

export function scoreChunksLexically(
  plan: QueryPlan,
  options: {
    topK?: number;
    respectTargetFilters?: boolean;
  } = {}
): LexicalScoredChunk[] {
  if (plan.intent === 'out_of_scope') {
    return [];
  }

  const normalizedQuery = normalizeQueryForLexical(
    plan.standaloneQuery || plan.originalQuery
  );
  const normalizedOriginal = normalizeQueryForLexical(plan.originalQuery);
  const combinedQueryText = `${normalizedQuery} ${normalizedOriginal}`.trim();
  const queryTokens = Array.from(new Set(tokenize(combinedQueryText)));

  const targetProjectSet = new Set(plan.targetProjects);
  const targetCategorySet = new Set(plan.targetCategories);
  const isBroadProjectOverview =
    (plan.intent === 'project_overview' || plan.intent === 'project_comparison') &&
    targetProjectSet.size === 0;
  const isExplicitComparison =
    plan.intent === 'project_comparison' && targetProjectSet.size >= 2;
  const isSingleProjectComparisonFollowUp =
    plan.intent === 'project_comparison' && targetProjectSet.size === 1;

  // Candidate filtering (only narrow strictly when QueryPlan targets exact entities/single category,
  // while keeping overview/other projects available for comparisons or broad discovery)
  let pool = CHUNK_VOCAB;
  if (options.respectTargetFilters !== false) {
    if (targetProjectSet.size > 0 && !isSingleProjectComparisonFollowUp && plan.scope !== 'multi_part') {
      const projectMatches = CHUNK_VOCAB.filter(
        ({ chunk }) =>
          chunk.project_number !== null && targetProjectSet.has(chunk.project_number)
      );
      if (projectMatches.length > 0) {
        pool = projectMatches;
      }
    } else if (
      plan.intent !== 'ambiguous' &&
      targetProjectSet.size === 0 &&
      targetCategorySet.size > 0 &&
      !isBroadProjectOverview
    ) {
      const catMatches = CHUNK_VOCAB.filter(({ chunk }) =>
        targetCategorySet.has(chunk.category)
      );
      if (catMatches.length > 0) {
        pool = catMatches;
      }
    }
  }

  const scored: Array<{ entry: ChunkVocabEntry; rawScore: number; matchedExactEntity: boolean }> = [];

  for (const entry of pool) {
    const { chunk, titleTokens, keywordTokens, contentTokens } = entry;
    let score = 0;
    let matchedExactEntity = false;

    // 1. Explicit target project match
    if (chunk.project_number && targetProjectSet.has(chunk.project_number)) {
      score += 12;
      matchedExactEntity = true;
    } else if (isBroadProjectOverview && chunk.category === 'project') {
      score += chunk.document_id === 'projects-overview' ? 4.5 : 3.2;
    } else if (isSingleProjectComparisonFollowUp && chunk.category === 'project') {
      score += chunk.document_id === 'projects-overview' ? 5 : 2;
    }

    // 2. Category alignment boost (skip default ambiguous categories so typos search evenly)
    if (plan.intent !== 'ambiguous' && targetCategorySet.has(chunk.category)) {
      score += targetCategorySet.size === 1 ? 4 : 2.5;
    }

    // 3. Exact & fuzzy keyword / phrase matches
    for (const kw of chunk.keywords) {
      const kwTokens = tokenize(kw);
      if (kwTokens.length === 0) continue;

      if (kwTokens.length === 1) {
        const tok = kwTokens[0];
        if (queryTokens.includes(tok)) {
          score += 3.5;
          if (titleTokens.has(tok)) matchedExactEntity = true;
        } else if (
          queryTokens.some((qt) => qt.length >= 4 && boundedEditDistance(qt, tok, qt.length >= 7 ? 2 : 1) <= (qt.length >= 7 ? 2 : 1))
        ) {
          score += 2.2;
        }
      } else {
        const phraseRe = new RegExp(`\\b${kwTokens.join('\\s+')}\\b`, 'i');
        if (phraseRe.test(combinedQueryText)) {
          score += 5;
          matchedExactEntity = true;
        }
      }
    }

    // 4. Title exact/fuzzy boost
    for (const qToken of queryTokens) {
      if (STOP_WORDS.has(qToken)) continue;
      if (titleTokens.has(qToken)) {
        score += 2.5;
        matchedExactEntity = true;
      }
    }

    // 5. General content token + typo overlap
    for (const qToken of queryTokens) {
      if (
        STOP_WORDS.has(qToken) ||
        (qToken.length < 3 && qToken !== 'ai' && qToken !== 'ml' && qToken !== 'c')
      ) {
        continue;
      }
      if (contentTokens.has(qToken)) {
        score += 1;
      } else if (hasFuzzyTokenMatch(qToken, keywordTokens) || hasFuzzyTokenMatch(qToken, contentTokens)) {
        score += 0.55;
      }
    }

    // For explicit multi-project comparison or broad overview, never drop target projects by threshold.
    const guaranteedInclusion =
      (isExplicitComparison && chunk.project_number !== null && targetProjectSet.has(chunk.project_number)) ||
      (isBroadProjectOverview && chunk.category === 'project');

    if (score >= 2 || guaranteedInclusion) {
      scored.push({ entry, rawScore: score, matchedExactEntity });
    }
  }

  scored.sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    if (a.entry.chunk.document_id === 'projects-overview') return -1;
    if (b.entry.chunk.document_id === 'projects-overview') return 1;
    return a.entry.chunk.document_id.localeCompare(b.entry.chunk.document_id);
  });

  const maxScore = Math.max(1, scored[0]?.rawScore ?? 1);
  const topK = options.topK ?? 7;

  return scored.slice(0, topK).map(({ entry, rawScore, matchedExactEntity }) => ({
    chunk: toRetrievedChunk(entry.chunk, rawScore / (maxScore + 2)),
    rawScore,
    matchedExactEntity,
  }));
}

export function getCanonicalChunkByProjectNumber(
  projectNumber: string,
  score = 0.5
): RetrievedRagChunk | null {
  const match = PORTFOLIO_CHUNKS.find(
    (c) => c.category === 'project' && c.project_number === projectNumber
  );
  return match ? toRetrievedChunk(match, score) : null;
}

export function getCanonicalProjectChunks(score = 0.45): RetrievedRagChunk[] {
  return PORTFOLIO_CHUNKS.filter(
    (c) => c.category === 'project' && c.project_number !== null
  ).map((c) => toRetrievedChunk(c, score));
}
