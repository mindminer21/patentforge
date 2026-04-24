import { Router } from 'express';
const hooks: any[] = [];
const router = Router();
router.post('/webhooks/register', (req, res) => { hooks.push({ id: String(Date.now()), ...req.body, userId: (req as any).user.userId }); res.status(201).json(hooks.at(-1)); });
router.get('/webhooks', (_req, res) => res.json(hooks));
router.delete('/webhooks/:id', (req, res) => { const idx = hooks.findIndex(h => h.id === req.params.id); if (idx >= 0) hooks.splice(idx, 1); res.status(204).send(); });
export default router;
