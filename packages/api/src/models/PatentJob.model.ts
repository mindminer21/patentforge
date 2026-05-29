import mongoose, { Schema, Document } from 'mongoose';

export interface IPatentJob extends Document {
  jobId: string;
  userId: string;
  tenantId: string;
  status: 'queued' | 'active' | 'completed' | 'failed';
  inputDisclosure: object;
  options: object;
  patentId?: string;
  error?: string;
  webhookUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PatentJobSchema = new Schema<IPatentJob>({
  jobId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  tenantId: { type: String, required: true, index: true },
  status: { type: String, enum: ['queued', 'active', 'completed', 'failed'], default: 'queued' },
  inputDisclosure: { type: Schema.Types.Mixed, required: true },
  options: { type: Schema.Types.Mixed, default: {} },
  patentId: String,
  error: String,
  webhookUrl: String,
}, { timestamps: true });

export const PatentJob = mongoose.model<IPatentJob>('PatentJob', PatentJobSchema);
