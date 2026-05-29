import 'dotenv/config';
import Bull from 'bull';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { PatentGenerationEngine } from '../../api/src/patent/PatentGenerationEngine';
import { createLLMAdapter } from '../../api/src/llm/LLMAdapterFactory';
import { RagService } from '../../api/src/rag/RagService';
import { PatentJob } from '../../api/src/models/PatentJob.model';
import { PatentDocument } from '../../api/src/models/PatentDocument.model';
import { AttorneyProfile } from '../../api/src/models/AttorneyProfile.model';
import { fireWebhook } from '../../api/src/utils/webhook';
import { logger } from '../../api/src/utils/logger';

const patentQueue = new Bull('patent-generation', process.env.REDIS_URL!);

async function bootstrap(): Promise<void> {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/patentforge');

  patentQueue.process(10, async (job) => {
    const { disclosure, options, userId, tenantId } = job.data;
    await PatentJob.findOneAndUpdate({ jobId: job.id }, { status: 'active' });

    try {
      const llm = createLLMAdapter(options.llmProvider || process.env.DEFAULT_LLM_PROVIDER!, options.llmModel);
      const rag = new RagService();
      const styleProfile = options.styleProfileId ? await AttorneyProfile.findById(options.styleProfileId) : undefined;
      const engine = new PatentGenerationEngine(llm, rag, styleProfile || undefined);
      const result = await engine.generate(disclosure, options);

      const patent = await PatentDocument.create({
        patentId: uuidv4(),
        version: 1,
        userId,
        tenantId,
        status: 'draft',
        disclosure,
        sections: result.sections,
        warnings: result.warnings,
        metadata: result.metadata,
      });

      await PatentJob.findOneAndUpdate({ jobId: job.id }, { status: 'completed', patentId: patent.patentId });
      if (job.data.webhookUrl) {
        await fireWebhook(job.data.webhookUrl, { event: 'patent.generation.complete', jobId: job.id, patentId: patent.patentId, timestamp: new Date().toISOString() });
      }
      return { patentId: patent.patentId };
    } catch (error) {
      await PatentJob.findOneAndUpdate({ jobId: job.id }, { status: 'failed', error: (error as Error).message });
      throw error;
    }
  });

  patentQueue.on('failed', (job, err) => logger.error({ jobId: job.id, error: err.message }, 'Job failed'));
}

bootstrap().catch((err) => {
  logger.error(err);
  process.exit(1);
});
