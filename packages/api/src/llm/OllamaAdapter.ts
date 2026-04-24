import axios from 'axios';
import { LLMAdapter, LLMMessage, LLMOptions, LLMResponse } from './LLMAdapter.interface';

export class OllamaAdapter implements LLMAdapter {
  provider = 'ollama';
  constructor(private defaultModel = 'llama3.1') {}

  async complete(messages: LLMMessage[], options: LLMOptions = {}): Promise<LLMResponse> {
    const { data } = await axios.post('http://localhost:11434/api/chat', {
      model: options.model || this.defaultModel,
      messages,
      stream: false,
      options: {
        num_predict: options.maxTokens ?? 8192,
        temperature: options.temperature ?? 0.3,
      },
    });

    return {
      text: data.message?.content || '',
      tokensUsed: data.eval_count || 0,
      model: data.model || this.defaultModel,
    };
  }
}
