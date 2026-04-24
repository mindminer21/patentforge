import { Router } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { PatentDocument } from '../models/PatentDocument.model';
import { PatentJob } from '../models/PatentJob.model';
import { patentQueue } from '../queue/patentQueue';
import { DisclosureProcessor } from '../patent/DisclosureProcessor';
import { ExportService } from '../export/ExportService';

const router = Router();
const processor = new DisclosureProcessor();
const exporter = new ExportService();

const generateSchema = z.object({ mode: z.enum(['mindminer_refs', 'raw', 'hybrid']), mindminer: z.any().optional(), disclosure: z.any().optional(), options: z.any().optional() });

router.post('/patent/generate', async (req, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.format());
  try {
    const result = await processor.process(parsed.data as any);
    const jobId = uuidv4();
    await PatentJob.create({ jobId, userId: (req as any).user.userId, tenantId: (req as any).user.tenantId, status: 'queued', inputDisclosure: result.disclosure, options: parsed.data.options || {}, webhookUrl: parsed.data.options?.webhookUrl });
    await patentQueue.add({ disclosure: result.disclosure, options: parsed.data.options || {}, userId: (req as any).user.userId, tenantId: (req as any).user.tenantId, webhookUrl: parsed.data.options?.webhookUrl }, { jobId });
    return res.status(202).json({ jobId, status: 'queued', estimatedSeconds: 120, warnings: result.warnings });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
});

router.get('/patent/:id', async (req, res) => {
  const patent = await PatentDocument.findOne({ patentId: req.params.id });
  if (!patent) return res.status(404).json({ error: 'Not found' });
  return res.json(patent);
});

router.put('/patent/:id/refine', async (req, res) => {
  const patent = await PatentDocument.findOne({ patentId: req.params.id });
  if (!patent) return res.status(404).json({ error: 'Not found' });
  patent.version += 1;
  patent.versionHistory.push({ version: patent.version, createdAt: new Date(), changeNote: req.body.feedback || 'Refined', snapshot: patent.toObject() } as any);
  await patent.save();
  res.json(patent);
});

router.post('/patent/:id/export', async (req, res) => {
  const patent = await PatentDocument.findOne({ patentId: req.params.id });
  if (!patent) return res.status(404).json({ error: 'Not found' });
  const format = req.body.format || 'docx';
  const output = format === 'pdf' ? await exporter.exportPdf(patent as any) : await exporter.exportDocx({ ...(patent.toObject() as any), id: patent.patentId });
  res.json({ downloadUrl: output, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() });
});

router.get('/patent/:id/warnings', async (req, res) => {
  const patent = await PatentDocument.findOne({ patentId: req.params.id }, { warnings: 1, _id: 0 });
  if (!patent) return res.status(404).json({ error: 'Not found' });
  res.json(patent.warnings);
});

router.get('/patent', async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const data = await PatentDocument.find({ userId: (req as any).user.userId }).skip((page - 1) * limit).limit(limit);
  res.json(data);
});

router.delete('/patent/:id', async (req, res) => {
  await PatentDocument.deleteOne({ patentId: req.params.id, userId: (req as any).user.userId });
  res.status(204).send();
});

export default router;
