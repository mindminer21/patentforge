import mongoose, { Schema, Document } from 'mongoose';

export interface IPatentDocument extends Document {
  patentId: string;
  version: number;
  userId: string;
  tenantId: string;
  status: 'draft' | 'refined' | 'exported';
  disclosure: object;
  sections: {
    title: string;
    crossReference?: string;
    field: string;
    background: string;
    summary: string;
    briefDescription?: string;
    detailedDescription: string;
    claims: Array<{
      number: number;
      text: string;
      type: 'independent' | 'dependent';
      claimType: string;
      dependsOn?: number;
    }>;
    abstract: string;
  };
  warnings: Array<{ code: string; message: string; section: string; severity: string }>;
  metadata: {
    llmProvider: string;
    llmModel: string;
    tokensUsed: number;
    durationMs: number;
    ragChunksRetrieved: number;
  };
  versionHistory: Array<{
    version: number;
    createdAt: Date;
    changeNote?: string;
    snapshot: object;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const PatentDocumentSchema = new Schema<IPatentDocument>({
  patentId: { type: String, required: true, index: true },
  version: { type: Number, default: 1 },
  userId: { type: String, required: true, index: true },
  tenantId: { type: String, required: true },
  status: { type: String, enum: ['draft', 'refined', 'exported'], default: 'draft' },
  disclosure: Schema.Types.Mixed,
  sections: {
    title: String,
    crossReference: String,
    field: String,
    background: String,
    summary: String,
    briefDescription: String,
    detailedDescription: String,
    claims: [{ number: Number, text: String, type: String, claimType: String, dependsOn: Number }],
    abstract: String,
  },
  warnings: [{ code: String, message: String, section: String, severity: String }],
  metadata: {
    llmProvider: String,
    llmModel: String,
    tokensUsed: { type: Number, default: 0 },
    durationMs: { type: Number, default: 0 },
    ragChunksRetrieved: { type: Number, default: 0 },
  },
  versionHistory: [{ version: Number, createdAt: Date, changeNote: String, snapshot: Schema.Types.Mixed }],
}, { timestamps: true });

export const PatentDocument = mongoose.model<IPatentDocument>('PatentDocument', PatentDocumentSchema);
