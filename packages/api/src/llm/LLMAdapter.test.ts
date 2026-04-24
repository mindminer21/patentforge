import { describe, it, expect, vi } from 'vitest';
import { AnthropicAdapter } from './AnthropicAdapter';

vi.mock('@anthropic-ai/sdk', () => {
  return {
    default: class {
      messages = { create: vi.fn().mockResolvedValue({ content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 10, output_tokens: 5 }, model: 'claude-sonnet-4-6' }) };
    },
  };
});

describe('AnthropicAdapter', () => {
  it('maps system message and aggregates tokens', async () => {
    const adapter = new AnthropicAdapter();
    const res = await adapter.complete([{ role: 'system', content: 'sys' }, { role: 'user', content: 'hi' }]);
    expect(res.tokensUsed).toBe(15);
    expect(res.text).toBe('ok');
  });
});
