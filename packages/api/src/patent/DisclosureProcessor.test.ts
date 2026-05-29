import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { DisclosureProcessor, DisclosureValidationError } from './DisclosureProcessor';

vi.mock('axios');

describe('DisclosureProcessor', () => {
  const processor = new DisclosureProcessor();

  it('throws when no problems', async () => {
    await expect(processor.process({ mode: 'raw', disclosure: { problems: [], solutions: [{ title: 's', body: 'x'.repeat(300) }] } } as any)).rejects.toBeInstanceOf(DisclosureValidationError);
  });

  it('throws when no solutions', async () => {
    await expect(processor.process({ mode: 'raw', disclosure: { problems: [{ title: 'p', body: 'x'.repeat(300) }], solutions: [] } } as any)).rejects.toBeInstanceOf(DisclosureValidationError);
  });

  it('returns warning when no components', async () => {
    const res = await processor.process({ mode: 'raw', disclosure: { problems: [{ title: 'p', body: 'x'.repeat(300) }], solutions: [{ title: 's', body: 'x'.repeat(300) }] } } as any);
    expect(res.warnings.some(w => w.code === 'NO_COMPONENTS')).toBe(true);
  });

  it('normalizes mindminer response', async () => {
    (axios.get as any).mockResolvedValueOnce({ data: [{ title: 'p', body: 'x'.repeat(200) }] }).mockResolvedValueOnce({ data: [{ title: 's', body: 'x'.repeat(200), components: [] }] }).mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: { title: 'a' } });
    const d = await processor.fetchFromMindMiner({ problemIds: ['1'], solutionIds: ['2'], applicationId: '3' });
    expect(d.problems.length).toBe(1);
    expect(d.solutions.length).toBe(1);
  });
});
