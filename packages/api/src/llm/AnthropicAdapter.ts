import Anthropic from '@anthropic-ai/sdk';
import { LLMAdapter, LLMMessage, LLMOptions, LLMResponse } from './LLMAdapter.interface';

export class AnthropicAdapter implements LLMAdapter {
  provider = 'anthropic';
  private client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  constructor(private defaultModel = 'claude-sonnet-4-6') {}

  async complete(messages: LLMMessage[], options: LLMOptions = {}): Promise<LLMResponse> {
    const system = messages.find(m => m.role === 'system')?.content;
    const nonSystem = messages.filter(m => m.role !== 'system').map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));
    const response = await this.client.messages.create({
      model: options.model || this.defaultModel,
      max_tokens: options.maxTokens ?? 8192,
      temperature: options.temperature ?? 0.3,
      system,
      messages: nonSystem,
    });
    const text = response.content.map(c => ('text' in c ? c.text : '')).join('\n').trim();
    const tokensUsed = (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0);
    return { text, tokensUsed, model: response.model };
  }
}
