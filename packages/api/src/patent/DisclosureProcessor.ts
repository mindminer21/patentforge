import axios from 'axios';
import { GenerateRequest, InventionDisclosure, PatentWarning } from 'patentforge-shared';

export class DisclosureValidationError extends Error {
  constructor(public errors: string[]) {
    super(errors.join('; '));
  }
}

type ValidationResult = { disclosure: InventionDisclosure; warnings: PatentWarning[]; errors: string[] };

type MindMinerRefs = NonNullable<GenerateRequest['mindminer']>;

export class DisclosureProcessor {
  async process(request: GenerateRequest): Promise<ValidationResult> {
    const disclosure = request.mode === 'mindminer_refs'
      ? await this.fetchFromMindMiner(request.mindminer || {})
      : this.normalize(request.disclosure || {});

    const result = this.validate(disclosure);
    if (result.errors.length) throw new DisclosureValidationError(result.errors);
    return result;
  }

  async fetchFromMindMiner(refs: MindMinerRefs): Promise<InventionDisclosure> {
    const baseUrl = refs.baseUrl || process.env.MINDMINER_API_URL;
    const headers = { Authorization: `Bearer ${refs.apiKey || process.env.MINDMINER_API_KEY}` };

    const [problems, solutions, components, application] = await Promise.all([
      refs.problemIds?.length ? axios.get(`${baseUrl}/problems`, { params: { ids: refs.problemIds }, headers }) : Promise.resolve({ data: [] }),
      refs.solutionIds?.length ? axios.get(`${baseUrl}/solutions`, { params: { ids: refs.solutionIds }, headers }) : Promise.resolve({ data: [] }),
      refs.componentIds?.length ? axios.get(`${baseUrl}/components`, { params: { ids: refs.componentIds }, headers }) : Promise.resolve({ data: [] }),
      refs.applicationId ? axios.get(`${baseUrl}/applications/${refs.applicationId}`, { headers }) : Promise.resolve({ data: undefined }),
    ]);

    const mappedSolutions = (solutions.data || []).map((s: any) => ({ ...s, components: s.components?.length ? s.components : components.data || [] }));
    return this.normalize({ problems: problems.data, solutions: mappedSolutions, application: application.data });
  }

  normalize(input: Partial<InventionDisclosure>): InventionDisclosure {
    return {
      title: input.title || input.application?.title || input.solutions?.[0]?.title,
      problems: input.problems || [],
      solutions: input.solutions || [],
      application: input.application,
    };
  }

  validate(disclosure: InventionDisclosure): ValidationResult {
    const errors: string[] = [];
    const warnings: PatentWarning[] = [];
    if (!disclosure.problems.length) errors.push('Cannot generate Background without a Problem');
    if (!disclosure.solutions.length) errors.push('Cannot generate Claims without a Solution');

    for (const problem of disclosure.problems) {
      if ((problem.body || '').length < 100) warnings.push({ code: 'PROBLEM_SHORT', message: 'Background may be superficial; enrich Problem.body', section: 'background', severity: 'warning' });
    }
    for (const solution of disclosure.solutions) {
      if (!solution.components?.length) warnings.push({ code: 'NO_COMPONENTS', message: 'Apparatus claims may be thin without Components', section: 'claims', severity: 'warning' });
      if ((solution.body || '').length < 200) warnings.push({ code: 'SOLUTION_SHORT', message: 'Detailed Description may be thin; enrich Solution.body', section: 'detailedDescription', severity: 'warning' });
    }

    return { disclosure, warnings, errors };
  }
}
