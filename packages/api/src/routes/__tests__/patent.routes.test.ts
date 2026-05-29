import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { app } from '../../app';
import { mockDisclosure } from '../../__fixtures__/mockDisclosure';

let mongo: MongoMemoryServer;
const testJwt = jwt.sign({ userId: 'u1', tenantId: 't1' }, process.env.JWT_SECRET || 'dev-secret');

describe('patent routes', () => {
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
    await mongoose.connect(mongo.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('POST /api/v1/patent/generate returns 202', async () => {
    const res = await request(app).post('/api/v1/patent/generate').set('Authorization', `Bearer ${testJwt}`).send({ mode: 'raw', disclosure: mockDisclosure, options: { async: true, llmProvider: 'openai' } });
    expect(res.status).toBe(202);
    expect(res.body.jobId).toBeDefined();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/v1/patent/generate').send({ mode: 'raw', disclosure: mockDisclosure });
    expect(res.status).toBe(401);
  });
});
