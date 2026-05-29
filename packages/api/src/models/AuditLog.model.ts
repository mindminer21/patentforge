import mongoose, { Schema } from 'mongoose';

const AuditLogSchema = new Schema({
  userId: { type: String, required: true, index: true },
  tenantId: { type: String, required: true, index: true },
  action: { type: String, required: true },
  resourceType: String,
  resourceId: String,
  inputHash: String,
  outputHash: String,
  metadata: Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
}, { timestamps: true });

AuditLogSchema.pre('save', function(next) {
  if (!this.isNew) {
    next(new Error('AuditLog records are immutable'));
  } else {
    next();
  }
});

export const AuditLog = mongoose.model('AuditLog', AuditLogSchema);
