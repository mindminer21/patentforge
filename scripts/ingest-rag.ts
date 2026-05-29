#!/usr/bin/env tsx
import { QdrantClient } from '@qdrant/js-client-rest';
import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';
import { createHash, randomUUID } from 'crypto';

const CHUNK_SIZE = 512;
const CHUNK_OVERLAP = 64;
const BATCH_SIZE = 100;

function walkDir(dir: string, extensions: string[]): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...walkDir(full, extensions));
    else if (extensions.some(ext => full.endsWith(ext))) files.push(full);
  }
  return files;
}

function chunkText(text: string, chunkSize: number, overlap: number): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(text.length, start + chunkSize);
    let piece = text.slice(start, end);
    const lastBreak = piece.lastIndexOf('\n\n');
    if (lastBreak > chunkSize * 0.6 && end < text.length) piece = piece.slice(0, lastBreak);
    chunks.push(piece.trim());
    start += Math.max(1, piece.length - overlap);
  }
  return chunks.filter(Boolean);
}

function generateDeterministicId(filename: string, chunkIndex: number): string {
  const hash = createHash('sha1').update(`${filename}:${chunkIndex}`).digest('hex');
  return randomUUID({ disableEntropyCache: true }).replace(/-.+$/, `-${hash.slice(0, 12)}`);
}

function parseMetadata(filepath: string) {
  const parts = filepath.split(path.sep);
  const source = parts.includes('mpep') ? 'MPEP' : 'REFERENCE';
  const chapter = parts.find(p => p.startsWith('chapter-'))?.replace('chapter-', '') || 'unknown';
  const section = path.basename(filepath).replace(path.extname(filepath), '').replace('section-', '');
  return { source, chapter, section, startPage: 1 };
}

async function ingest(sourceDir: string, collection: string): Promise<void> {
  const qdrant = new QdrantClient({ url: process.env.QDRANT_URL || 'http://localhost:6333' });
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const collections = await qdrant.getCollections();
  if (!collections.collections.find(c => c.name === collection)) {
    await qdrant.createCollection(collection, { vectors: { size: 3072, distance: 'Cosine' } });
  }

  const files = walkDir(sourceDir, ['.txt', '.md']);
  for (const file of files) {
    console.log(`Ingesting: ${file}`);
    const text = fs.readFileSync(file, 'utf-8');
    const chunks = chunkText(text, CHUNK_SIZE * 4, CHUNK_OVERLAP * 4);
    const metadata = parseMetadata(file);

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const embedResponse = await openai.embeddings.create({ model: 'text-embedding-3-large', input: batch });
      const points = batch.map((chunk, j) => ({
        id: generateDeterministicId(file, i + j),
        vector: embedResponse.data[j].embedding,
        payload: { text: chunk, source: metadata.source, chapter: metadata.chapter, section: metadata.section, page: metadata.startPage + Math.floor((i + j) * 2), chunkIndex: i + j, filename: path.basename(file) },
      }));
      await qdrant.upsert(collection, { points });
      console.log(`  Upserted ${points.length} chunks (batch ${Math.floor(i / BATCH_SIZE) + 1})`);
    }
  }

  console.log('Ingestion complete.');
}

const sourceArg = process.argv.includes('--source') ? process.argv[process.argv.indexOf('--source') + 1] : './data';
const colArg = process.argv.includes('--collection') ? process.argv[process.argv.indexOf('--collection') + 1] : process.env.QDRANT_COLLECTION || 'patent_reference';
ingest(sourceArg, colArg).catch((err) => { console.error(err); process.exit(1); });
