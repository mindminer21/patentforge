import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();
router.post('/auth/login', (req, res) => {
  const token = jwt.sign({ userId: 'demo-user', tenantId: 'demo-tenant', email: req.body.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: Number(process.env.JWT_EXPIRY || 3600) });
  const refreshToken = jwt.sign({ userId: 'demo-user', type: 'refresh' }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
  res.json({ token, refreshToken });
});
router.post('/auth/refresh', (req, res) => {
  const payload = jwt.verify(req.body.refreshToken, process.env.JWT_SECRET || 'dev-secret') as any;
  const token = jwt.sign({ userId: payload.userId, tenantId: 'demo-tenant' }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: Number(process.env.JWT_EXPIRY || 3600) });
  res.json({ token });
});
router.post('/auth/logout', (_req, res) => res.status(204).send());
export default router;
