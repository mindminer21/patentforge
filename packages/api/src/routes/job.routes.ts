import { Router } from 'express';
import { PatentJob } from '../models/PatentJob.model';

const router = Router();
router.get('/job/:jobId', async (req, res) => res.json(await PatentJob.findOne({ jobId: req.params.jobId, userId: (req as any).user.userId })));
router.get('/jobs', async (req, res) => res.json(await PatentJob.find({ userId: (req as any).user.userId })));
export default router;
