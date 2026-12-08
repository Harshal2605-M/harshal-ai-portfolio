import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require('@next/env');
const ts = require('typescript');

const projectRoot = process.cwd();
loadEnvConfig(projectRoot);

const isDryRun = process.argv.includes('--dry-run');
const outDir = path.join(projectRoot, 'node_modules', '.cache', 'rag-ingest');

function compileRagModules() {
  if (existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });

  const entryFiles = [
    path.join(projectRoot, 'src', 'data', 'portfolioData.ts'),
    path.join(projectRoot, 'src', 'lib', 'rag', 'config.ts'),
    path.join(projectRoot, 'src', 'lib', 'rag', 'documents.ts'),
    path.join(projectRoot, 'src', 'lib', 'rag', 'embeddings.ts'),
    path.join(projectRoot, 'src', 'lib', 'rag', 'qdrant.ts'),
    path.join(projectRoot, 'src', 'lib', 'rag', 'ingest.ts'),
  ];

  const program = ts.createProgram(entryFiles, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    esModuleInterop: true,
    strict: true,
    skipLibCheck: true,
    rootDir: path.join(projectRoot, 'src'),
    outDir,
  });

  const emitResult = program.emit();
  const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics);
  if (diagnostics.length > 0) {
    for (const diag of diagnostics) {
      const msg = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
      console.error(`[rag:ingest] TypeScript error: ${msg}`);
    }
    process.exit(1);
  }
}

async function main() {
  compileRagModules();

  if (isDryRun) {
    const docsMod = await import(
      pathToFileURL(path.join(outDir, 'lib', 'rag', 'documents.js')).href
    );
    const chunks = docsMod.buildPortfolioRagChunks();
    console.log(`\n[rag:check] Generated ${chunks.length} canonical RAG chunks from src/data/portfolioData.ts:\n`);
    for (const chunk of chunks) {
      console.log(
        `- ${chunk.document_id} | title="${chunk.title}" | category=${chunk.category} | project=${chunk.project_number ?? '-'} | status=${chunk.status} | chars=${chunk.content.length} | point_id=${chunk.point_id}`
      );
    }
    console.log('');
    return;
  }

  const ingestMod = await import(
    pathToFileURL(path.join(outDir, 'lib', 'rag', 'ingest.js')).href
  );

  console.log('[rag:ingest] Starting portfolio knowledge ingestion into Qdrant Cloud...');
  const report = await ingestMod.ingestPortfolioKnowledge();

  console.log('\n[rag:ingest] Ingestion Summary');
  console.log(`  Collection:      ${report.collection}`);
  console.log(`  Embedding Model: ${report.embeddingModel} (${report.dimensions}d)`);
  console.log(`  Total Chunks:    ${report.totalChunks}`);
  console.log(`  Upserted:        ${report.upserted}`);
  console.log(`  Stale Removed:   ${report.deletedStale}`);
  console.log(`  Failed:          ${report.failed.length}`);

  if (report.failed.length > 0) {
    console.error('\n[rag:ingest] Failed chunks:');
    for (const fail of report.failed) {
      console.error(`  - ${fail.document_id} (${fail.title}): ${fail.error}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[rag:ingest] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
