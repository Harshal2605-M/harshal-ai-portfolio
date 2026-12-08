import { GoogleGenAI } from '@google/genai';
import { RAG_CONFIG } from './config';

export type EmbeddingTaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

export interface EmbedTextOptions {
  apiKey: string;
  text: string;
  taskType: EmbeddingTaskType;
  title?: string;
  timeoutMs?: number;
}

function l2Normalize(vector: number[]): number[] {
  let normSq = 0;
  for (const v of vector) {
    normSq += v * v;
  }
  const norm = Math.sqrt(normSq);
  if (!Number.isFinite(norm) || norm === 0) return vector;
  return vector.map((v) => v / norm);
}

export async function generateEmbedding({
  apiKey,
  text,
  taskType,
  title,
  timeoutMs = 10000,
}: EmbedTextOptions): Promise<number[]> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.embedContent({
    model: RAG_CONFIG.embeddingModel,
    contents: text,
    config: {
      taskType,
      title: taskType === 'RETRIEVAL_DOCUMENT' ? title : undefined,
      outputDimensionality: RAG_CONFIG.embeddingDimensions,
      abortSignal: AbortSignal.timeout(timeoutMs),
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!Array.isArray(values) || values.length !== RAG_CONFIG.embeddingDimensions) {
    throw new Error(
      `Invalid embedding dimension: expected ${RAG_CONFIG.embeddingDimensions}, got ${values?.length ?? 0}`
    );
  }

  return l2Normalize(values);
}

export async function generateQueryEmbedding(apiKey: string, query: string): Promise<number[]> {
  return generateEmbedding({
    apiKey,
    text: query,
    taskType: 'RETRIEVAL_QUERY',
    timeoutMs: 8000,
  });
}
