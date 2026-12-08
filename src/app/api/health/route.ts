import { NextResponse } from 'next/server';
import { RAG_CONFIG } from '@/lib/rag/config';
import { isQdrantConfigured } from '@/lib/rag/qdrant';

export const dynamic = 'force-dynamic';

export async function GET() {
  const geminiConfigured = Boolean((process.env.GEMINI_API_KEY ?? '').trim());
  const qdrantConfigured = isQdrantConfigured();
  const githubConfigured = Boolean((process.env.GITHUB_USERNAME ?? '').trim());

  return NextResponse.json({
    status: 'ok',
    gemini_configured: geminiConfigured,
    qdrant_configured: qdrantConfigured,
    rag_ready: geminiConfigured && qdrantConfigured,
    embedding_model: RAG_CONFIG.embeddingModel,
    generation_model: RAG_CONFIG.generationModel,
    vector_collection: RAG_CONFIG.qdrantCollection,
    github_configured: githubConfigured,
  });
}
