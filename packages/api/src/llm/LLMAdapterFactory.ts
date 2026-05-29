import { LLMAdapter } from './LLMAdapter.interface';
import { AnthropicAdapter } from './AnthropicAdapter';
import { OpenAIAdapter } from './OpenAIAdapter';
import { OllamaAdapter } from './OllamaAdapter';

export function createLLMAdapter(provider: string, model?: string): LLMAdapter {
  switch (provider) {
    case 'anthropic': return new AnthropicAdapter(model);
    case 'openai': return new OpenAIAdapter(model);
    case 'ollama': return new OllamaAdapter(model);
    default: throw new Error(`Unknown LLM provider: ${provider}`);
  }
}
