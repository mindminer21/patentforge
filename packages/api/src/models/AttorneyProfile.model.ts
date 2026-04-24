import mongoose, { Schema, Document } from 'mongoose';

export interface IAttorneyProfile extends Document {
  name: string;
  tenantId: string;
  userId: string;
  preferences: {
    claimOrder?: string[];
    transitionalPhrase?: string;
    preambleStyle?: 'concise' | 'verbose';
    dependentClaimCount?: { min: number; max: number };
    jurisdictions?: string[];
    forbiddenTerms?: string[];
    requiredBoilerplate?: { [section: string]: string };
    customSystemPrompt?: string;
  };
  isDefault: boolean;
}

const AttorneyProfileSchema = new Schema<IAttorneyProfile>({
  name: { type: String, required: true },
  tenantId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  preferences: {
    claimOrder: [String],
    transitionalPhrase: { type: String, default: 'comprising' },
    preambleStyle: { type: String, default: 'concise' },
    dependentClaimCount: { min: { type: Number, default: 3 }, max: { type: Number, default: 8 } },
    jurisdictions: [String],
    forbiddenTerms: [String],
    requiredBoilerplate: { type: Map, of: String },
    customSystemPrompt: String,
  },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

export const AttorneyProfile = mongoose.model<IAttorneyProfile>('AttorneyProfile', AttorneyProfileSchema);
