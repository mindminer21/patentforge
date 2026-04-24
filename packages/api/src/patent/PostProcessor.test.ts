import { describe, it, expect } from 'vitest';
import { checkAntecedentBasis, enforceAbstractLength } from './PostProcessor';

describe('PostProcessor', () => {
  it('checkAntecedentBasis should detect missing antecedent', () => {
    const warnings = checkAntecedentBasis([{ number: 1, text: 'A method comprising: processing data with the processor, and storing the data.', type: 'independent', claimType: 'method' } as any]);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it('checkAntecedentBasis should pass when introduced prior', () => {
    const warnings = checkAntecedentBasis([
      { number: 1, text: 'A method comprising: processing data with a processor.', type: 'independent', claimType: 'method' } as any,
      { number: 2, text: 'The method of claim 1, wherein the processor stores the data.', type: 'dependent', claimType: 'method', dependsOn: 1 } as any,
    ]);
    expect(warnings.length).toBe(0);
  });

  it('enforceAbstractLength should truncate at sentence boundary', () => {
    const long = `${'word '.repeat(149)}. ${'extra '.repeat(10)}.`;
    const out = enforceAbstractLength(long);
    expect(out.endsWith('.')).toBe(true);
    expect(out.split(/\s+/).length).toBeLessThanOrEqual(150);
  });

  it('enforceAbstractLength should return unchanged when <= 150 words', () => {
    const text = 'short abstract text';
    expect(enforceAbstractLength(text)).toBe(text);
  });
});
