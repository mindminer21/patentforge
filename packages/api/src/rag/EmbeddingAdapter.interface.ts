import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export interface EmbeddingAdapter {
  embed(input: string): Promise<number[]>;
  embedBatch(input: string[]): Promise<number[][]>;
}

export class OpenAIEmbeddingAdapter implements EmbeddingAdapter {
  private client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  private model = process.env.EMBEDDING_MODEL || 'text-embedding-3-large';

  async embed(input: string): Promise<number[]> {
    const response = await this.client.embeddings.create({ model: this.model, input });
    return response.data[0].embedding;
  }

  async embedBatch(input: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({ model: this.model, input });
    return response.data.map(r => r.embedding);
  }
}

export class AnthropicEmbeddingAdapter implements EmbeddingAdapter {
  private client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  async embed(input: string): Promise<number[]> {
    const response = await this.client.beta.embeddings.create({ model: 'voyage-3', input: [input] as any });
    return (response as any).data[0].embedding;
  }

  async embedBatch(input: string[]): Promise<number[][]> {
    const response = await this.client.beta.embeddings.create({ model: 'voyage-3', input: input as any });
    return (response as any).data.map((r: any) => r.embedding);
  }
}

export function createEmbeddingAdapter(provider: string): EmbeddingAdapter {
  return provider === 'anthropic' ? new AnthropicEmbeddingAdapter() : new OpenAIEmbeddingAdapter();
}
