import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../models/AuditLog.model';
import { hashObject } from '../utils/hash';

export async function auditLogMiddleware(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.path.startsWith('/api/v1')) {
    const user = (req as any).user || {};
    await AuditLog.create({
      userId: user.userId || 'unknown',
      tenantId: user.tenantId || 'default',
      action: `${req.method} ${req.path}`,
      resourceType: req.path.split('/')[3],
      resourceId: req.path.split('/')[4],
      inputHash: hashObject(req.body || {}),
      metadata: { correlationId: (req as any).correlationId },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });
  }
  next();
}
