// Disclosure types (mirror MindMiner data models)
export interface ProblemInput {
  _id?: string;
  title: string;
  shortTitle?: string;
  teaser?: string;
  body: string;
  status?: string;
  votes?: number;
  tags?: string[];
  parentProblem?: ProblemInput;
  children?: ProblemInput[];
  files?: FileRef[];
  isAiGenerated?: boolean;
}

export interface ComponentInput {
  _id?: string;
  title: string;
  description: string;
  isSelected?: boolean;
  files?: FileRef[];
}

export interface SolutionInput {
  _id?: string;
  title: string;
  shortTitle?: string;
  teaser?: string;
  body: string;
  status?: string;
  votes?: number;
  tags?: string[];
  components?: ComponentInput[];
  subSolutions?: SolutionInput[];
  parentSolution?: SolutionInput;
  files?: FileRef[];
  isAiGenerated?: boolean;
}

export interface ApplicationInput {
  _id?: string;
  title: string;
  teaser?: string;
  body?: string;
  status?: string;
  tags?: string[];
  improves?: Array<{ value: string; waste: string; text: string }>;
  influencers?: string[];
}

export interface InventionDisclosure {
  title?: string;
  problems: ProblemInput[];
  solutions: SolutionInput[];
  application?: ApplicationInput;
}

export interface FileRef {
  url: string;
  filename: string;
  mimeType: string;
}

// Patent application output types
export interface PatentClaim {
  number: number;
  text: string;
  type: 'independent' | 'dependent';
  claimType: 'method' | 'apparatus' | 'system' | 'crm' | 'composition';
  dependsOn?: number;
}

export interface PatentApplication {
  id: string;
  version: number;
  status: 'draft' | 'refined' | 'exported';
  createdAt: string;
  updatedAt: string;
  disclosure: InventionDisclosure;
  sections: {
    title: string;
    crossReference?: string;
    field: string;
    background: string;
    summary: string;
    briefDescription?: string;
    detailedDescription: string;
    claims: PatentClaim[];
    abstract: string;
  };
  warnings: PatentWarning[];
  metadata: GenerationMetadata;
}

export interface PatentWarning {
  code: string;
  message: string;
  section: string;
  severity: 'error' | 'warning' | 'info';
}

export interface GenerationMetadata {
  llmProvider: string;
  llmModel: string;
  tokensUsed: number;
  durationMs: number;
  ragChunksRetrieved: number;
}

// API request/response types
export interface GenerateRequest {
  mode: 'mindminer_refs' | 'raw' | 'hybrid';
  mindminer?: {
    problemIds?: string[];
    solutionIds?: string[];
    componentIds?: string[];
    applicationId?: string;
    baseUrl?: string;
    apiKey?: string;
  };
  disclosure?: Partial<InventionDisclosure>;
  options?: GenerationOptions;
}

export interface GenerationOptions {
  claimCount?: { min: number; max: number };
  independentClaims?: Array<'method' | 'apparatus' | 'system' | 'crm'>;
  transitionalPhrase?: 'comprising' | 'consisting essentially of' | 'consisting of';
  styleProfileId?: string;
  llmProvider?: 'anthropic' | 'openai' | 'ollama';
  llmModel?: string;
  jurisdiction?: 'USPTO';
  async?: boolean;
  webhookUrl?: string;
}

export interface JobStatus {
  jobId: string;
  status: 'queued' | 'active' | 'completed' | 'failed';
  progress?: number;
  patentId?: string;
  error?: string;
  estimatedSeconds?: number;
}
