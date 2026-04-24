import { Router } from 'express';
import { AttorneyProfile } from '../models/AttorneyProfile.model';

const router = Router();
router.post('/attorney-profile', async (req, res) => res.status(201).json(await AttorneyProfile.create({ ...req.body, userId: (req as any).user.userId, tenantId: (req as any).user.tenantId })));
router.get('/attorney-profile/:id', async (req, res) => res.json(await AttorneyProfile.findById(req.params.id)));
router.put('/attorney-profile/:id', async (req, res) => res.json(await AttorneyProfile.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.get('/attorney-profiles', async (req, res) => res.json(await AttorneyProfile.find({ tenantId: (req as any).user.tenantId })));
router.delete('/attorney-profile/:id', async (req, res) => { await AttorneyProfile.findByIdAndDelete(req.params.id); res.status(204).send(); });
export default router;
