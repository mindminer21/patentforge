import { GenerationOptions, InventionDisclosure, PatentClaim, PatentWarning } from 'patentforge-shared';
import { IAttorneyProfile } from '../models/AttorneyProfile.model';
import { LLMAdapter } from '../llm/LLMAdapter.interface';
import { RagService } from '../rag/RagService';
import { checkAntecedentBasis, enforceAbstractLength, lintMpep } from './PostProcessor';

export interface GeneratedPatent {
  sections: {
    title: string;
    field: string;
    background: string;
    summary: string;
    detailedDescription: string;
    claims: PatentClaim[];
    abstract: string;
  };
  warnings: PatentWarning[];
  metadata: {
    llmProvider: string;
    llmModel: string;
    tokensUsed: number;
    durationMs: number;
    ragChunksRetrieved: number;
  };
}

export function buildSystemPrompt(ragContext: string, styleProfile?: IAttorneyProfile): string {
  const styleInstructions = styleProfile ? `
ATTORNEY DRAFTING PREFERENCES:
- Claim order: ${styleProfile.preferences.claimOrder?.join(', ') || 'method, apparatus, crm'}
- Transitional phrase: ${styleProfile.preferences.transitionalPhrase || 'comprising'}
- Preamble style: ${styleProfile.preferences.preambleStyle || 'concise'}
- Forbidden terms: ${styleProfile.preferences.forbiddenTerms?.join(', ') || 'none'}
${styleProfile.preferences.customSystemPrompt || ''}
` : '';

  return `You are a USPTO registered patent agent with 20 years of experience drafting software and technology patents. You are an expert in Slusky's invention analysis and claiming methodology and follow the Manual of Patent Examining Procedure (MPEP) precisely.

REFERENCE MATERIALS:
${ragContext}

MANDATORY DRAFTING RULES:
1. Every claim is a single sentence ending with a period
2. Use open transitional phrase "comprising" unless instructed otherwise
3. Antecedent basis: introduce claim elements with "a" or "an"; reuse with "the" or "said"
4. Never use means-plus-function language ("means for...") without explicit instruction
5. Independent claims must be as broad as the disclosure supports — omit specific implementation details
6. Each dependent claim adds exactly one limitation to the referenced claim
7. Abstract must not exceed 150 words
8. Never use first-person ("I", "we", "our")
9. Never use sales or marketing language ("revolutionary", "innovative", "best-in-class")
10. Do not reference specific competitors or prior art products by name
11. Do not claim perpetual motion, natural laws, or abstract ideas without specific technical implementation
12. Method claims use active gerunds (receiving, processing, generating)
13. Apparatus claims use structural language ("a processor configured to...")

${styleInstructions}

Generate only the requested content. Do not add explanations, commentary, or metadata.`;
}

export class PatentGenerationEngine {
  constructor(private llm: LLMAdapter, private rag: RagService, private styleProfile?: IAttorneyProfile) {}

  async generate(disclosure: InventionDisclosure, options: GenerationOptions): Promise<GeneratedPatent> {
    const startTime = Date.now();
    let totalTokens = 0;
    let totalRagChunks = 0;

    const claimsResult = await this.generateClaims(disclosure, options);
    totalTokens += claimsResult.tokensUsed;
    totalRagChunks += claimsResult.ragChunksRetrieved;

    const detailedDescResult = await this.generateDetailedDescription(disclosure, claimsResult.claims, options);
    totalTokens += detailedDescResult.tokensUsed;

    const summaryResult = await this.generateSummary(disclosure, claimsResult.claims, options);
    totalTokens += summaryResult.tokensUsed;

    const backgroundResult = await this.generateBackground(disclosure, options);
    totalTokens += backgroundResult.tokensUsed;

    const fieldResult = await this.generateField(disclosure, options);
    totalTokens += fieldResult.tokensUsed;

    const abstractResult = await this.generateAbstract(disclosure, claimsResult.claims, summaryResult.text, options);
    totalTokens += abstractResult.tokensUsed;

    const titleResult = await this.generateTitle(disclosure, options);
    totalTokens += titleResult.tokensUsed;

    const warnings = [...claimsResult.warnings, ...lintMpep(claimsResult.claims, abstractResult.text)];

    return {
      sections: {
        title: titleResult.text,
        field: fieldResult.text,
        background: backgroundResult.text,
        summary: summaryResult.text,
        detailedDescription: detailedDescResult.text,
        claims: claimsResult.claims,
        abstract: abstractResult.text,
      },
      warnings,
      metadata: {
        llmProvider: this.llm.provider,
        llmModel: options.llmModel || 'default',
        tokensUsed: totalTokens,
        durationMs: Date.now() - startTime,
        ragChunksRetrieved: totalRagChunks,
      },
    };
  }

  private parseClaims(text: string): PatentClaim[] {
    return text.split('\n').map(l => l.trim()).filter(l => /^\d+\./.test(l)).map((line) => {
      const number = Number(line.match(/^(\d+)\./)?.[1]);
      const claimText = line.replace(/^\d+\.\s*/, '');
      const dependentMatch = claimText.match(/claim\s+(\d+)/i);
      const claimType = /computer-readable|crm/i.test(claimText) ? 'crm' : /apparatus|system/i.test(claimText) ? 'apparatus' : 'method';
      return { number, text: claimText, type: dependentMatch ? 'dependent' : 'independent', claimType: claimType as any, dependsOn: dependentMatch ? Number(dependentMatch[1]) : undefined };
    });
  }

  private async generateClaims(disclosure: InventionDisclosure, options: GenerationOptions) {
    const tech = disclosure.problems[0]?.title || 'software';
    const chunks = await this.rag.retrieve(`independent claims ${tech} method apparatus CRM claim drafting Slusky`, 5);
    const system = buildSystemPrompt(this.rag.formatContext(chunks), this.styleProfile);
    const components = disclosure.solutions.flatMap(s => s.components || []);
    const independent = options.independentClaims || ['method', 'apparatus', 'crm'];
    const dependentCount = options.claimCount?.min ? Math.max(1, Math.floor((options.claimCount.min - independent.length) / independent.length)) : 3;

    const user = `INVENTION DISCLOSURE:\nTitle: ${disclosure.title || ''}\n\nPROBLEM(S) BEING SOLVED:\n${disclosure.problems.map(p => `- ${p.title}: ${p.body}`).join('\n')}\n\nSOLUTION OVERVIEW:\n${disclosure.solutions.map(s => `- ${s.title}: ${s.body}`).join('\n')}\n\nSTRUCTURAL COMPONENTS:\n${components.map(c => `- ${c.title}: ${c.description}`).join('\n')}\n\nIMPROVEMENTS CLAIMED:\n${disclosure.application?.improves?.map(i => `- ${i.value} (eliminates ${i.waste}): ${i.text}`).join('\n') || 'Not specified'}\n\nGenerate a complete set of patent claims following these requirements:\n1. Start with ${independent.join(', ')} independent claims — one per type\n2. Each independent claim should be as broad as the disclosure supports\n3. Follow with ${dependentCount} dependent claims per independent claim\n4. Each claim is a SINGLE SENTENCE\n5. Use transitional phrase "${options.transitionalPhrase || 'comprising'}"\n6. Establish antecedent basis: introduce elements with "a/an", reuse with "the/said"\n7. Format: "1. [Preamble], [transitional phrase]: [element 1]; [element 2]; ..."\n\nOutput format — return ONLY the numbered claims, no preamble or explanation:`;
    const res = await this.llm.complete([{ role: 'system', content: system }, { role: 'user', content: user }]);
    const claims = this.parseClaims(res.text);
    const warnings = checkAntecedentBasis(claims);
    return { claims, warnings, tokensUsed: res.tokensUsed, ragChunksRetrieved: chunks.length };
  }

  private async generateBackground(disclosure: InventionDisclosure, _options: GenerationOptions) {
    const user = `PROBLEM(S) TO ADDRESS:\n${disclosure.problems.map(p => `${p.title}: ${p.body}`).join('\n\n')}\n\nTRIZ WASTE TYPES (prior art deficiencies):\n${disclosure.application?.improves?.map(i => `- Eliminates ${i.waste}: ${i.text}`).join('\n') || 'Not specified'}`;
    return this.llm.complete([{ role: 'user', content: user }]);
  }

  private async generateDetailedDescription(disclosure: InventionDisclosure, claims: PatentClaim[], _options: GenerationOptions) {
    const components = disclosure.solutions.flatMap(s => s.components || []);
    const subSolutions = disclosure.solutions.flatMap(s => s.subSolutions || []);
    const user = `CLAIMS TO SUPPORT:\n${claims.map(c => `${c.number}. ${c.text}`).join('\n')}\n\nSOLUTION DETAILS:\n${disclosure.solutions[0]?.body || ''}\n\nCOMPONENTS:\n${components.map((c, i) => `Component ${i + 1}: ${c.title}\n${c.description}`).join('\n\n')}\n\nALTERNATIVE EMBODIMENTS:\n${subSolutions.map(s => `- ${s.title}: ${s.body}`).join('\n') || 'None provided'}`;
    return this.llm.complete([{ role: 'user', content: user }]);
  }

  private async generateSummary(disclosure: InventionDisclosure, claims: PatentClaim[], _options: GenerationOptions) {
    return this.llm.complete([{ role: 'user', content: `Generate Summary from disclosure ${disclosure.title || ''} and claims:\n${claims.map(c => c.text).join('\n')}` }]);
  }

  private async generateField(disclosure: InventionDisclosure, _options: GenerationOptions) {
    return this.llm.complete([{ role: 'user', content: `Generate technical field paragraph based on: ${disclosure.problems.map(p => p.title).join(', ')}` }]);
  }

  private async generateAbstract(disclosure: InventionDisclosure, claims: PatentClaim[], summary: string, _options: GenerationOptions) {
    const raw = await this.llm.complete([{ role: 'user', content: `Generate abstract (<=150 words) from ${disclosure.title || ''}, claims: ${claims[0]?.text || ''}, summary: ${summary}` }]);
    return { ...raw, text: enforceAbstractLength(raw.text) };
  }

  private async generateTitle(disclosure: InventionDisclosure, _options: GenerationOptions) {
    return this.llm.complete([{ role: 'user', content: `Generate concise patent title for: ${disclosure.title || disclosure.solutions[0]?.title || ''}` }]);
  }
}
