import OpenAI from 'openai';
import { LLMAdapter, LLMMessage, LLMOptions, LLMResponse } from './LLMAdapter.interface';

export class OpenAIAdapter implements LLMAdapter {
  provider = 'openai';
  private client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  constructor(private defaultModel = 'gpt-4o') {}

  async complete(messages: LLMMessage[], options: LLMOptions = {}): Promise<LLMResponse> {
    const response = await this.client.chat.completions.create({
      model: options.model || this.defaultModel,
      max_tokens: options.maxTokens ?? 8192,
      temperature: options.temperature ?? 0.3,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    });
    return {
      text: response.choices[0]?.message?.content || '',
      tokensUsed: response.usage?.total_tokens || 0,
      model: response.model,
    };
  }
}
