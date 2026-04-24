import { QdrantClient } from '@qdrant/js-client-rest';
import { createEmbeddingAdapter, EmbeddingAdapter } from './EmbeddingAdapter.interface';

export interface RagChunk {
  text: string;
  source: string;
  section: string;
  score: number;
}

export class RagService {
  private qdrant: QdrantClient;
  private embeddingAdapter: EmbeddingAdapter;
  private collection: string;

  constructor() {
    this.qdrant = new QdrantClient({ url: process.env.QDRANT_URL });
    this.collection = process.env.QDRANT_COLLECTION || 'patent_reference';
    this.embeddingAdapter = createEmbeddingAdapter(process.env.EMBEDDING_PROVIDER || 'openai');
  }

  async retrieve(query: string, topK = 5, filter?: object): Promise<RagChunk[]> {
    const embedding = await this.embeddingAdapter.embed(query);
    const results = await this.qdrant.search(this.collection, {
      vector: embedding,
      limit: topK,
      with_payload: true,
      filter,
    });
    return results.map((r: any) => ({
      text: r.payload?.text as string,
      source: r.payload?.source as string,
      section: r.payload?.section as string,
      score: r.score,
    }));
  }

  formatContext(chunks: RagChunk[]): string {
    return chunks.map(c => `[Source: ${c.source} §${c.section}]\n${c.text}`).join('\n\n---\n\n');
  }
}
