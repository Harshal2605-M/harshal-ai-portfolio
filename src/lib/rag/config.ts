export const RAG_CONFIG = {
  embeddingModel: (process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-001').trim(),
  embeddingDimensions: 768,
  generationModel: (process.env.GEMINI_GENERATION_MODEL ?? 'gemini-2.5-flash').trim(),
  qdrantCollection: (process.env.QDRANT_COLLECTION ?? 'harshal_portfolio_rag').trim(),
  defaultTopK: 4,
  similarityThreshold: 0.42,
  chunkMaxChars: Number(process.env.RAG_CHUNK_MAX_CHARS ?? 2400) || 2400,
  chunkOverlapChars: Number(process.env.RAG_CHUNK_OVERLAP_CHARS ?? 180) || 180,
  maxMessageChars: 1200,
  maxHistoryTurns: 6,
  maxHistoryTurnChars: 2000,
  lastUpdated: '2026-12-07',
} as const;
