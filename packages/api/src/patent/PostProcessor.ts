import { PatentClaim, PatentWarning } from 'patentforge-shared';

export function checkAntecedentBasis(claims: PatentClaim[]): PatentWarning[] {
  const warnings: PatentWarning[] = [];
  const introduced = new Map<string, number>();

  for (const claim of claims) {
    const indefiniteArticlePattern = /\b(a|an)\s+([a-z][a-z\s]+?)(?:\s+(?:configured|adapted|arranged|operable|that|which|wherein)|\s*[,;:])/gi;
    const definiteArticlePattern = /\bthe\s+([a-z][a-z\s]+?)(?:\s+(?:configured|adapted|arranged|operable|that|which|wherein)|\s*[,;:])/gi;

    let match;
    while ((match = indefiniteArticlePattern.exec(claim.text)) !== null) {
      const term = match[2].trim().toLowerCase();
      if (!introduced.has(term)) introduced.set(term, claim.number);
    }

    while ((match = definiteArticlePattern.exec(claim.text)) !== null) {
      const term = match[1].trim().toLowerCase();
      if (!introduced.has(term)) {
        warnings.push({
          code: 'ANTECEDENT_BASIS_MISSING',
          message: `Claim ${claim.number}: "the ${term}" used without prior introduction`,
          section: 'claims',
          severity: 'error',
        });
      }
    }
  }

  return warnings;
}

export function lintMpep(claims: PatentClaim[], abstract: string): PatentWarning[] {
  const warnings: PatentWarning[] = [];
  const relativeTerms = ['substantially', 'approximately', 'about', 'fast', 'slow', 'large', 'small', 'high', 'low'];

  if (abstract.trim().split(/\s+/).length > 150) {
    warnings.push({ code: 'ABSTRACT_TOO_LONG', message: 'Abstract exceeds 150 words', section: 'abstract', severity: 'error' });
  }

  for (const claim of claims) {
    const text = claim.text.toLowerCase();
    if (text.includes('means for')) {
      warnings.push({ code: 'MEANS_PLUS_FUNCTION', message: `Claim ${claim.number} contains "means for"`, section: 'claims', severity: 'warning' });
    }
    if (claim.claimType === 'method' && !/(comprising|consisting|wherein)/.test(text.split(':')[0] || '')) {
      warnings.push({ code: 'METHOD_PREAMBLE', message: `Claim ${claim.number} method preamble may be malformed`, section: 'claims', severity: 'warning' });
    }
    for (const term of relativeTerms) {
      if (text.includes(` ${term} `)) {
        warnings.push({ code: 'RELATIVE_TERM', message: `Claim ${claim.number} uses relative term "${term}"`, section: 'claims', severity: 'warning' });
      }
    }
    if (claim.text.split(/\s+/).length > 500) {
      warnings.push({ code: 'CLAIM_TOO_LONG', message: `Claim ${claim.number} exceeds 500 words`, section: 'claims', severity: 'warning' });
    }
  }

  return warnings;
}

export function enforceAbstractLength(abstract: string): string {
  const words = abstract.trim().split(/\s+/);
  if (words.length <= 150) return abstract;
  const sentences = abstract.split(/(?<=[.!?])\s+/);
  let result = '';
  for (const sentence of sentences) {
    const candidate = result ? `${result} ${sentence}` : sentence;
    if (candidate.trim().split(/\s+/).length <= 150) {
      result = candidate;
    } else {
      break;
    }
  }
  return result;
}
