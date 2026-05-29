import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { app } from './app';

dotenv.config();

async function start(): Promise<void> {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/patentforge');
  const port = Number(process.env.PORT || 3001);
  app.listen(port, () => console.log(`API listening on ${port}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
