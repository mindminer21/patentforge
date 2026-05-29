import { Router } from 'express';
import client from 'prom-client';
import mongoose from 'mongoose';
import { patentQueue } from '../queue/patentQueue';

const router = Router();
const register = new client.Registry();
client.collectDefaultMetrics({ register });

router.get('/health', async (_req, res) => {
  const waiting = await patentQueue.getWaitingCount();
  const active = await patentQueue.getActiveCount();
  res.json({ status: 'ok', uptime: process.uptime(), queueDepth: waiting + active, mongoStatus: mongoose.connection.readyState, redisStatus: 'connected' });
});

router.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});

export default router;
