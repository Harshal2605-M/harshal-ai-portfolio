import { RAG_CONFIG } from './config';
import type { RagDocumentCategory, RagDocumentChunk } from './documents';

export interface QdrantPoint {
  id: string;
  vector: number[];
  payload: Omit<RagDocumentChunk, 'point_id' | 'keywords'>;
}

export interface QdrantSearchFilter {
  category?: RagDocumentCategory;
  categories?: RagDocumentCategory[];
  project_number?: string;
  project_numbers?: string[];
}

export interface RetrievedRagChunk {
  document_id: string;
  title: string;
  category: RagDocumentCategory;
  project_number: string | null;
  source_file: string;
  status: string;
  last_updated: string;
  chunk_index: number;
  total_chunks: number;
  content: string;
  score: number;
}

export interface QdrantCredentials {
  url: string;
  apiKey: string;
  collection: string;
}

export function getQdrantCredentials(): QdrantCredentials | null {
  const rawUrl = (process.env.QDRANT_URL ?? '').trim().replace(/\/+$/, '');
  const apiKey = (process.env.QDRANT_API_KEY ?? '').trim();
  if (!rawUrl || !apiKey) {
    return null;
  }
  return {
    url: rawUrl,
    apiKey,
    collection: RAG_CONFIG.qdrantCollection,
  };
}

export function isQdrantConfigured(): boolean {
  return getQdrantCredentials() !== null;
}

async function qdrantRequest<T>(
  creds: QdrantCredentials,
  path: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 10000, ...fetchInit } = init;
  const response = await fetch(`${creds.url}${path}`, {
    ...fetchInit,
    headers: {
      'api-key': creds.apiKey,
      'Content-Type': 'application/json',
      ...(fetchInit.headers ?? {}),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Qdrant HTTP ${response.status} on ${path}: ${text.slice(0, 300)}`);
  }

  return (await response.json()) as T;
}

export async function ensureQdrantCollection(creds: QdrantCredentials): Promise<void> {
  const encodedName = encodeURIComponent(creds.collection);
  const checkRes = await fetch(`${creds.url}/collections/${encodedName}`, {
    headers: { 'api-key': creds.apiKey },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });

  if (checkRes.status === 404) {
    await qdrantRequest(creds, `/collections/${encodedName}`, {
      method: 'PUT',
      body: JSON.stringify({
        vectors: {
          size: RAG_CONFIG.embeddingDimensions,
          distance: 'Cosine',
        },
      }),
    });
  } else if (!checkRes.ok) {
    const errText = await checkRes.text().catch(() => '');
    throw new Error(`Qdrant collection check failed (${checkRes.status}): ${errText.slice(0, 200)}`);
  } else {
    const info = (await checkRes.json()) as {
      result?: { config?: { params?: { vectors?: { size?: number } } } };
    };
    const existingSize = info.result?.config?.params?.vectors?.size;
    if (typeof existingSize === 'number' && existingSize !== RAG_CONFIG.embeddingDimensions) {
      throw new Error(
        `Qdrant collection "${creds.collection}" dimension mismatch: expected ${RAG_CONFIG.embeddingDimensions}, found ${existingSize}`
      );
    }
  }

  // Ensure keyword payload indexes exist for filtered retrieval
  const indexFields = ['category', 'project_number', 'status'];
  for (const fieldName of indexFields) {
    await qdrantRequest(creds, `/collections/${encodedName}/index?wait=true`, {
      method: 'PUT',
      body: JSON.stringify({
        field_name: fieldName,
        field_schema: 'keyword',
      }),
    });
  }
}

export async function upsertQdrantPoints(
  creds: QdrantCredentials,
  points: QdrantPoint[]
): Promise<void> {
  if (points.length === 0) return;
  const encodedName = encodeURIComponent(creds.collection);
  await qdrantRequest(creds, `/collections/${encodedName}/points?wait=true`, {
    method: 'PUT',
    body: JSON.stringify({ points }),
    timeoutMs: 20000,
  });
}

interface QdrantScrollResponse {
  result?: {
    points?: { id: string | number }[];
    next_page_offset?: string | number | null;
  };
}

export async function deleteStaleQdrantPoints(
  creds: QdrantCredentials,
  validPointIds: Set<string>
): Promise<number> {
  const encodedName = encodeURIComponent(creds.collection);
  const existingIds: string[] = [];
  let offset: string | number | null = null;

  do {
    const scrollRes: QdrantScrollResponse = await qdrantRequest<QdrantScrollResponse>(
      creds,
      `/collections/${encodedName}/points/scroll`,
      {
        method: 'POST',
        body: JSON.stringify({
          limit: 100,
          with_payload: false,
          with_vector: false,
          ...(offset !== null ? { offset } : {}),
        }),
      }
    );

    for (const pt of scrollRes.result?.points ?? []) {
      existingIds.push(String(pt.id));
    }
    offset = scrollRes.result?.next_page_offset ?? null;
  } while (offset !== null);

  const staleIds = existingIds.filter((id) => !validPointIds.has(id));
  if (staleIds.length === 0) return 0;

  await qdrantRequest(creds, `/collections/${encodedName}/points/delete?wait=true`, {
    method: 'POST',
    body: JSON.stringify({ points: staleIds }),
  });

  return staleIds.length;
}

export async function queryQdrantSimilar(
  creds: QdrantCredentials,
  options: {
    vector: number[];
    topK?: number;
    scoreThreshold?: number;
    filter?: QdrantSearchFilter;
  }
): Promise<RetrievedRagChunk[]> {
  const encodedName = encodeURIComponent(creds.collection);
  const must: Record<string, unknown>[] = [];

  const categories = Array.from(
    new Set([
      ...(options.filter?.categories ?? []),
      ...(options.filter?.category ? [options.filter.category] : []),
    ])
  );
  if (categories.length === 1) {
    must.push({ key: 'category', match: { value: categories[0] } });
  } else if (categories.length > 1) {
    must.push({ key: 'category', match: { any: categories } });
  }

  const projectNumbers = Array.from(
    new Set([
      ...(options.filter?.project_numbers ?? []),
      ...(options.filter?.project_number ? [options.filter.project_number] : []),
    ])
  );
  if (projectNumbers.length === 1) {
    must.push({ key: 'project_number', match: { value: projectNumbers[0] } });
  } else if (projectNumbers.length > 1) {
    must.push({ key: 'project_number', match: { any: projectNumbers } });
  }

  const body: Record<string, unknown> = {
    query: options.vector,
    limit: options.topK ?? RAG_CONFIG.defaultTopK,
    with_payload: true,
    with_vector: false,
  };

  if (typeof options.scoreThreshold === 'number') {
    body.score_threshold = options.scoreThreshold;
  }
  if (must.length > 0) {
    body.filter = { must };
  }

  const res = await qdrantRequest<{
    result?: {
      points?: {
        id: string | number;
        score?: number;
        payload?: Omit<RetrievedRagChunk, 'score'>;
      }[];
    };
  }>(creds, `/collections/${encodedName}/points/query`, {
    method: 'POST',
    body: JSON.stringify(body),
    timeoutMs: 8000,
  });

  return (res.result?.points ?? [])
    .filter((pt): pt is { id: string | number; score: number; payload: Omit<RetrievedRagChunk, 'score'> } =>
      Boolean(pt.payload && typeof pt.payload.content === 'string')
    )
    .map((pt) => ({
      ...pt.payload,
      score: typeof pt.score === 'number' ? pt.score : 0,
    }));
}
