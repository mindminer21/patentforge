import { PatentApplication } from 'patentforge-shared';
import { mockDisclosure } from './mockDisclosure';
import { mockClaims } from './mockClaims';

export const mockPatentApplication: PatentApplication = {
  id: 'pat-1',
  version: 1,
  status: 'draft',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  disclosure: mockDisclosure,
  sections: {
    title: 'Distributed Cache Invalidation System',
    field: 'The present disclosure relates to distributed cache systems.',
    background: 'Background paragraph one.\n\nBackground paragraph two.',
    summary: 'Summary text.',
    detailedDescription: 'Detailed description text.',
    claims: mockClaims,
    abstract: 'An abstract under one hundred and fifty words.',
  },
  warnings: [],
  metadata: { llmProvider: 'openai', llmModel: 'gpt-4o', tokensUsed: 1000, durationMs: 1000, ragChunksRetrieved: 5 },
};
