import { RAG_CONFIG } from './config';
import { buildPortfolioRagChunks } from './documents';
import { generateEmbedding } from './embeddings';
import {
  deleteStaleQdrantPoints,
  ensureQdrantCollection,
  getQdrantCredentials,
  upsertQdrantPoints,
  type QdrantPoint,
} from './qdrant';

export interface IngestionFailure {
  document_id: string;
  title: string;
  error: string;
}

export interface IngestionReport {
  collection: string;
  embeddingModel: string;
  dimensions: number;
  totalChunks: number;
  upserted: number;
  deletedStale: number;
  failed: IngestionFailure[];
}

export async function ingestPortfolioKnowledge(): Promise<IngestionReport> {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Set it in .env or .env.local before ingesting.');
  }

  const qdrantCreds = getQdrantCredentials();
  if (!qdrantCreds) {
    throw new Error(
      'QDRANT_URL and QDRANT_API_KEY must be configured in .env or .env.local before ingesting.'
    );
  }

  const chunks = buildPortfolioRagChunks();
  await ensureQdrantCollection(qdrantCreds);

  const points: QdrantPoint[] = [];
  const failed: IngestionFailure[] = [];

  for (const chunk of chunks) {
    try {
      const vector = await generateEmbedding({
        apiKey,
        text: chunk.content,
        taskType: 'RETRIEVAL_DOCUMENT',
        title: chunk.title,
        timeoutMs: 15000,
      });

      points.push({
        id: chunk.point_id,
        vector,
        payload: {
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
        },
      });
    } catch (err) {
      failed.push({
        document_id: chunk.document_id,
        title: chunk.title,
        error: err instanceof Error ? err.message : 'Unknown embedding error',
      });
    }
  }

  await upsertQdrantPoints(qdrantCreds, points);

  const validIds = new Set(chunks.map((c) => c.point_id));
  const deletedStale =
    failed.length === 0 ? await deleteStaleQdrantPoints(qdrantCreds, validIds) : 0;

  return {
    collection: qdrantCreds.collection,
    embeddingModel: RAG_CONFIG.embeddingModel,
    dimensions: RAG_CONFIG.embeddingDimensions,
    totalChunks: chunks.length,
    upserted: points.length,
    deletedStale,
    failed,
  };
}
