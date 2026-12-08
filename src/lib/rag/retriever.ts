import { RAG_CONFIG } from './config';
import { generateQueryEmbedding } from './embeddings';
import {
  getCanonicalChunkByProjectNumber,
  getCanonicalProjectChunks,
  scoreChunksLexically,
} from './lexical';
import {
  getQdrantCredentials,
  queryQdrantSimilar,
  type QdrantCredentials,
  type QdrantSearchFilter,
  type RetrievedRagChunk,
} from './qdrant';
import type { QueryPlan } from './queryPrep';

export type RetrievalMode = 'semantic' | 'hybrid' | 'lexical_fallback';

export interface RrfCandidateDetail {
  document_id: string;
  title: string;
  category: RetrievedRagChunk['category'];
  project_number: string | null;
  originalScore: number;
  semanticRank: number | null;
  lexicalRank: number | null;
  rrfScore: number;
  source: 'semantic' | 'hybrid' | 'lexical';
}

export interface RetrieveContextInput {
  plan: QueryPlan;
  apiKey?: string;
  qdrantCreds?: QdrantCredentials | null;
  topKOverride?: number;
  forceLexicalFallback?: boolean;
  embedder?: (query: string) => Promise<number[]>;
}

export interface RetrievalResult {
  chunks: RetrievedRagChunk[];
  retrievalMode: RetrievalMode;
  adaptiveTopK: number;
  usedBroadSearch: boolean;
  usedTargetedSearch: boolean;
  filtersApplied: QdrantSearchFilter[];
  rrfApplied: boolean;
  rrfDetails: RrfCandidateDetail[];
  semanticCount: number;
  lexicalCount: number;
  embeddingCallsUsed: number;
  latencyMs: number;
  fallbackReason?: string;
}

export function computeAdaptiveTopK(
  plan: QueryPlan,
  topKOverride?: number
): number {
  if (typeof topKOverride === 'number' && Number.isFinite(topKOverride) && topKOverride >= 0) {
    return Math.floor(topKOverride);
  }

  if (plan.intent === 'out_of_scope') {
    return 0;
  }

  if (plan.intent === 'contact_links') {
    return 2;
  }

  const isSingleProjectFocused =
    plan.targetProjects.length === 1 &&
    plan.intent !== 'project_comparison' &&
    plan.scope !== 'multi_part';

  if (isSingleProjectFocused) {
    return RAG_CONFIG.focusedTopK; // 3: keep single-project detail/architecture tightly focused
  }

  const isExplicitMultiProjectComparison =
    plan.intent === 'project_comparison' && plan.targetProjects.length >= 2;

  if (isExplicitMultiProjectComparison) {
    return Math.min(RAG_CONFIG.broadTopK, plan.targetProjects.length + 2);
  }

  const isBroadProjectDiscovery =
    (plan.intent === 'project_overview' || plan.intent === 'project_comparison') &&
    plan.targetProjects.length <= 1;

  if (isBroadProjectDiscovery) {
    // All 6 project records + projects-overview (7), plus 1 extra slot if mixed with skills/profile.
    return plan.targetCategories.some((cat) => cat !== 'project') ? 8 : RAG_CONFIG.broadTopK;
  }

  if (plan.scope === 'multi_part' || plan.targetCategories.length >= 2) {
    return Math.min(
      RAG_CONFIG.comparisonTopK,
      Math.max(RAG_CONFIG.defaultTopK, plan.targetCategories.length * 2 + 1)
    );
  }

  if (plan.intent === 'education_certifications' && plan.targetCategories.length <= 1) {
    return RAG_CONFIG.focusedTopK;
  }

  return RAG_CONFIG.defaultTopK;
}

function deduplicateByDocumentId(chunks: RetrievedRagChunk[]): RetrievedRagChunk[] {
  const bestByDocId = new Map<string, RetrievedRagChunk>();
  for (const chunk of chunks) {
    const existing = bestByDocId.get(chunk.document_id);
    if (!existing || chunk.score > existing.score) {
      bestByDocId.set(chunk.document_id, { ...chunk });
    }
  }
  return Array.from(bestByDocId.values()).sort((a, b) => b.score - a.score);
}

function buildSemanticSearchSpecs(
  plan: QueryPlan,
  adaptiveTopK: number
): {
  targetedSpecs: Array<{
    filter: QdrantSearchFilter;
    topK: number;
    scoreThreshold: number;
  }>;
  runBroadSearch: boolean;
  broadTopK: number;
} {
  const targetedSpecs: Array<{
    filter: QdrantSearchFilter;
    topK: number;
    scoreThreshold: number;
  }> = [];

  const isBroadAllProjects =
    (plan.intent === 'project_overview' || plan.intent === 'project_comparison') &&
    plan.targetProjects.length === 0;

  if (plan.targetProjects.length >= 2) {
    targetedSpecs.push({
      filter: { project_numbers: plan.targetProjects },
      topK: Math.max(adaptiveTopK, plan.targetProjects.length + 1),
      // Lower cosine threshold ONLY under explicit ID filter so comparisons retrieve every requested project.
      scoreThreshold: 0.2,
    });
  } else if (plan.targetProjects.length === 1) {
    targetedSpecs.push({
      filter: { project_numbers: [plan.targetProjects[0]] },
      topK: 2,
      scoreThreshold: 0.24,
    });

    if (plan.intent === 'project_comparison') {
      targetedSpecs.push({
        filter: { categories: ['project'] },
        topK: adaptiveTopK,
        scoreThreshold: RAG_CONFIG.targetedSimilarityThreshold,
      });
    } else if (plan.targetCategories.some((c) => c !== 'project')) {
      targetedSpecs.push({
        filter: {
          categories: plan.targetCategories.filter((c) => c !== 'project'),
        },
        topK: 2,
        scoreThreshold: RAG_CONFIG.targetedSimilarityThreshold,
      });
    }
  } else if (isBroadAllProjects) {
    targetedSpecs.push({
      filter: { categories: ['project'] },
      topK: 7, // projects-overview + all 6 individual project records (01-06)
      scoreThreshold: 0.24,
    });
    const extraCategories = plan.targetCategories.filter((c) => c !== 'project');
    if (extraCategories.length > 0) {
      targetedSpecs.push({
        filter: { categories: extraCategories },
        topK: 2,
        scoreThreshold: RAG_CONFIG.targetedSimilarityThreshold,
      });
    }
  } else if (plan.targetCategories.length > 0 && plan.intent !== 'ambiguous') {
    targetedSpecs.push({
      filter: { categories: plan.targetCategories },
      topK: adaptiveTopK,
      scoreThreshold: RAG_CONFIG.targetedSimilarityThreshold,
    });
  }

  // Broad semantic pass catches cross-cutting/ambiguous context without overriding focused single-project slots.
  const isStrictFocusedProject =
    plan.targetProjects.length === 1 &&
    plan.scope === 'specific' &&
    plan.intent !== 'project_comparison';

  return {
    targetedSpecs,
    runBroadSearch: !isStrictFocusedProject || targetedSpecs.length === 0,
    broadTopK: Math.min(adaptiveTopK, RAG_CONFIG.defaultTopK),
  };
}

function fuseWithReciprocalRankFusion(
  plan: QueryPlan,
  semanticChunks: RetrievedRagChunk[],
  lexicalChunks: RetrievedRagChunk[],
  adaptiveTopK: number
): {
  chunks: RetrievedRagChunk[];
  rrfDetails: RrfCandidateDetail[];
  rrfApplied: boolean;
} {
  const k = RAG_CONFIG.rrfK;
  const semanticWeight = 1.0;
  const lexicalWeight = 0.65;

  const semanticRankMap = new Map<string, { rank: number; chunk: RetrievedRagChunk }>();
  semanticChunks.forEach((chunk, idx) => {
    semanticRankMap.set(chunk.document_id, { rank: idx + 1, chunk });
  });

  const lexicalRankMap = new Map<string, { rank: number; chunk: RetrievedRagChunk }>();
  lexicalChunks.forEach((chunk, idx) => {
    lexicalRankMap.set(chunk.document_id, { rank: idx + 1, chunk });
  });

  const allDocIds = new Set<string>([
    ...semanticRankMap.keys(),
    ...lexicalRankMap.keys(),
  ]);

  const targetProjectSet = new Set(plan.targetProjects);
  const targetCategorySet = new Set(plan.targetCategories);
  const isExplicitComparison =
    plan.intent === 'project_comparison' && targetProjectSet.size >= 2;
  const isBroadProjectOverview =
    (plan.intent === 'project_overview' || plan.intent === 'project_comparison') &&
    targetProjectSet.size === 0 &&
    targetCategorySet.has('project');

  const fused: Array<{
    chunk: RetrievedRagChunk;
    detail: RrfCandidateDetail;
  }> = [];

  for (const docId of allDocIds) {
    const semEntry = semanticRankMap.get(docId);
    const lexEntry = lexicalRankMap.get(docId);
    const baseChunk = semEntry?.chunk ?? lexEntry?.chunk;
    if (!baseChunk) continue;

    // Only admit pure-lexical (unseen in Qdrant) candidates when justified:
    // (1) explicit comparison target project, (2) broad 6-project overview gap-fill,
    // (3) semantic search returned fewer than adaptiveTopK and lexical score is strong (>= 0.45),
    // (4) ambiguous/typo query where embeddings struggled.
    const isTargetProject =
      baseChunk.project_number !== null && targetProjectSet.has(baseChunk.project_number);
    const isBroadProjectRecord =
      isBroadProjectOverview &&
      baseChunk.category === 'project' &&
      baseChunk.project_number !== null;
    const isStrongLexicalRescue =
      !semEntry &&
      lexEntry !== undefined &&
      (isTargetProject ||
        isBroadProjectRecord ||
        (semanticChunks.length < adaptiveTopK && lexEntry.chunk.score >= 0.45) ||
        (plan.intent === 'ambiguous' && lexEntry.chunk.score >= 0.55));

    if (!semEntry && !isStrongLexicalRescue) {
      continue;
    }

    let rrfScore = 0;
    if (semEntry) {
      rrfScore += semanticWeight / (k + semEntry.rank);
    }
    if (lexEntry) {
      rrfScore += lexicalWeight / (k + lexEntry.rank);
    }

    // Gentle metadata alignment tie-breakers (bounded well below rank 1/60 scale).
    if (isTargetProject) {
      rrfScore += isExplicitComparison ? 0.015 : 0.012;
    } else if (
      isBroadProjectOverview &&
      baseChunk.category === 'project' &&
      baseChunk.project_number !== null
    ) {
      rrfScore += 0.008;
    } else if (targetCategorySet.has(baseChunk.category)) {
      rrfScore += 0.004;
    }

    // Preserve original score (Qdrant cosine similarity for semantic hits, lexical score if rescued).
    const preservedChunk: RetrievedRagChunk = {
      ...baseChunk,
      score: semEntry ? semEntry.chunk.score : lexEntry!.chunk.score,
    };

    const source: RrfCandidateDetail['source'] =
      semEntry && lexEntry ? 'hybrid' : semEntry ? 'semantic' : 'lexical';

    fused.push({
      chunk: preservedChunk,
      detail: {
        document_id: baseChunk.document_id,
        title: baseChunk.title,
        category: baseChunk.category,
        project_number: baseChunk.project_number,
        originalScore: preservedChunk.score,
        semanticRank: semEntry?.rank ?? null,
        lexicalRank: lexEntry?.rank ?? null,
        rrfScore: Number(rrfScore.toFixed(6)),
        source,
      },
    });
  }

  fused.sort((a, b) => {
    if (b.detail.rrfScore !== a.detail.rrfScore) {
      return b.detail.rrfScore - a.detail.rrfScore;
    }
    return b.detail.originalScore - a.detail.originalScore;
  });

  // Coverage guarantee 1: for explicit comparisons, every requested project must be present.
  const selected = fused.slice(0, adaptiveTopK);
  if (isExplicitComparison) {
    for (const projNum of plan.targetProjects) {
      if (!selected.some((item) => item.chunk.project_number === projNum)) {
        const fromFused = fused.find((item) => item.chunk.project_number === projNum);
        const fallback = fromFused ?? (() => {
          const canonical = getCanonicalChunkByProjectNumber(projNum, 0.5);
          if (!canonical) return null;
          return {
            chunk: canonical,
            detail: {
              document_id: canonical.document_id,
              title: canonical.title,
              category: canonical.category,
              project_number: canonical.project_number,
              originalScore: canonical.score,
              semanticRank: null,
              lexicalRank: null,
              rrfScore: 0.015,
              source: 'lexical' as const,
            },
          };
        })();
        if (fallback) {
          if (selected.length >= adaptiveTopK && selected.length > 0) {
            const replaceIdx = [...selected]
              .reverse()
              .findIndex((item) => !targetProjectSet.has(item.chunk.project_number ?? ''));
            if (replaceIdx >= 0) {
              selected[selected.length - 1 - replaceIdx] = fallback;
            } else {
              selected.push(fallback);
            }
          } else {
            selected.push(fallback);
          }
        }
      }
    }
  }

  // Coverage guarantee 2: broad project overview / all-project comparison should cover all 6 project records (01-06).
  if (isBroadProjectOverview && adaptiveTopK >= 6) {
    const missingCanonical = getCanonicalProjectChunks(0.45).filter(
      (projChunk) => !selected.some((s) => s.chunk.project_number === projChunk.project_number)
    );
    for (const missing of missingCanonical) {
      const candidate = fused.find((f) => f.chunk.document_id === missing.document_id) ?? {
        chunk: missing,
        detail: {
          document_id: missing.document_id,
          title: missing.title,
          category: missing.category,
          project_number: missing.project_number,
          originalScore: missing.score,
          semanticRank: null,
          lexicalRank: null,
          rrfScore: 0.008,
          source: 'lexical' as const,
        },
      };

      if (selected.length < adaptiveTopK) {
        selected.push(candidate);
      } else {
        // Evict non-project-record extras only if needed so all 6 project records fit inside broadTopK.
        let evictIdx = -1;
        for (let i = selected.length - 1; i >= 0; i -= 1) {
          if (selected[i].chunk.category !== 'project' || selected[i].chunk.project_number === null) {
            evictIdx = i;
            break;
          }
        }
        if (evictIdx >= 0) {
          selected[evictIdx] = candidate;
        }
      }
    }
  }

  return {
    chunks: selected.map((item) => item.chunk),
    rrfDetails: selected.map((item) => item.detail),
    rrfApplied: lexicalChunks.length > 0,
  };
}

export async function retrieveRelevantContext({
  plan,
  apiKey,
  qdrantCreds = getQdrantCredentials(),
  topKOverride,
  forceLexicalFallback = false,
  embedder,
}: RetrieveContextInput): Promise<RetrievalResult> {
  const startedAt = Date.now();
  const adaptiveTopK = computeAdaptiveTopK(plan, topKOverride);

  if (plan.intent === 'out_of_scope' || adaptiveTopK === 0) {
    return {
      chunks: [],
      retrievalMode:
        !forceLexicalFallback && apiKey?.trim() && qdrantCreds
          ? 'semantic'
          : 'lexical_fallback',
      adaptiveTopK: 0,
      usedBroadSearch: false,
      usedTargetedSearch: false,
      filtersApplied: [],
      rrfApplied: false,
      rrfDetails: [],
      semanticCount: 0,
      lexicalCount: 0,
      embeddingCallsUsed: 0,
      latencyMs: Date.now() - startedAt,
    };
  }

  const trimmedApiKey = (apiKey ?? '').trim();
  const { targetedSpecs, runBroadSearch, broadTopK } = buildSemanticSearchSpecs(
    plan,
    adaptiveTopK
  );

  // Run typo-tolerant local lexical scoring up front (~0-1ms, 0 external calls).
  const lexicalPoolSize = Math.max(adaptiveTopK + 2, 7);
  const lexicalScored = scoreChunksLexically(plan, {
    topK: lexicalPoolSize,
    respectTargetFilters: true,
  });
  const lexicalChunks = lexicalScored.map((item) => item.chunk);

  if (forceLexicalFallback || (!embedder && !trimmedApiKey) || !qdrantCreds) {
    const slicedLexical = lexicalChunks.slice(0, adaptiveTopK);
    return {
      chunks: slicedLexical,
      retrievalMode: 'lexical_fallback',
      adaptiveTopK,
      usedBroadSearch: false,
      usedTargetedSearch: targetedSpecs.length > 0,
      filtersApplied: targetedSpecs.map((s) => s.filter),
      rrfApplied: false,
      rrfDetails: slicedLexical.map((chunk, idx) => ({
        document_id: chunk.document_id,
        title: chunk.title,
        category: chunk.category,
        project_number: chunk.project_number,
        originalScore: chunk.score,
        semanticRank: null,
        lexicalRank: idx + 1,
        rrfScore: 0,
        source: 'lexical',
      })),
      semanticCount: 0,
      lexicalCount: slicedLexical.length,
      embeddingCallsUsed: 0,
      latencyMs: Date.now() - startedAt,
      fallbackReason: forceLexicalFallback
        ? 'Forced lexical fallback for verification/testing.'
        : 'Gemini API key or Qdrant credentials unavailable.',
    };
  }

  let embeddingCallsUsed = 0;

  try {
    const queryText = plan.standaloneQuery || plan.originalQuery;
    embeddingCallsUsed = 1;
    const queryVector = embedder
      ? await embedder(queryText)
      : await generateQueryEmbedding(trimmedApiKey, queryText);

    const targetedPromises = targetedSpecs.map((spec) =>
      queryQdrantSimilar(qdrantCreds, {
        vector: queryVector,
        topK: spec.topK,
        scoreThreshold: spec.scoreThreshold,
        filter: spec.filter,
      })
    );

    const broadPromise = runBroadSearch
      ? queryQdrantSimilar(qdrantCreds, {
          vector: queryVector,
          topK: broadTopK,
          scoreThreshold: RAG_CONFIG.similarityThreshold,
        })
      : Promise.resolve<RetrievedRagChunk[]>([]);

    const [targetedResultSets, broadHits] = await Promise.all([
      Promise.all(targetedPromises),
      broadPromise,
    ]);

    const mergedSemantic = deduplicateByDocumentId([
      ...targetedResultSets.flat(),
      ...broadHits,
    ]);

    const fused = fuseWithReciprocalRankFusion(
      plan,
      mergedSemantic,
      lexicalChunks,
      adaptiveTopK
    );

    const mode: RetrievalMode = fused.rrfApplied ? 'hybrid' : 'semantic';

    return {
      chunks: fused.chunks,
      retrievalMode: mode,
      adaptiveTopK,
      usedBroadSearch: runBroadSearch,
      usedTargetedSearch: targetedSpecs.length > 0,
      filtersApplied: targetedSpecs.map((s) => s.filter),
      rrfApplied: fused.rrfApplied,
      rrfDetails: fused.rrfDetails,
      semanticCount: mergedSemantic.length,
      lexicalCount: lexicalChunks.length,
      embeddingCallsUsed,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown retrieval error';
    const slicedLexical = lexicalChunks.slice(0, adaptiveTopK);
    return {
      chunks: slicedLexical,
      retrievalMode: 'lexical_fallback',
      adaptiveTopK,
      usedBroadSearch: false,
      usedTargetedSearch: targetedSpecs.length > 0,
      filtersApplied: targetedSpecs.map((s) => s.filter),
      rrfApplied: false,
      rrfDetails: slicedLexical.map((chunk, idx) => ({
        document_id: chunk.document_id,
        title: chunk.title,
        category: chunk.category,
        project_number: chunk.project_number,
        originalScore: chunk.score,
        semanticRank: null,
        lexicalRank: idx + 1,
        rrfScore: 0,
        source: 'lexical',
      })),
      semanticCount: 0,
      lexicalCount: slicedLexical.length,
      embeddingCallsUsed,
      latencyMs: Date.now() - startedAt,
      fallbackReason: reason,
    };
  }
}
