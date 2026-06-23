import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
    }
  }
}

export async function resolveTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let tenantId = req.headers['x-tenant-id'] as string;

    // Fallback: subdomain resolution
    if (!tenantId) {
      const host = req.headers.host || '';
      const parts = host.split('.');
      
      // Assuming layout: tenant.localhost:3000 or tenant.kiaan.com
      // Only capture if subdomain is not 'www' and has at least a subdomain + main domain
      if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'api') {
        const subdomain = parts[0];
        const tenant = await prisma.tenant.findUnique({
          where: { domain: subdomain },
        });
        if (tenant) {
          tenantId = tenant.id;
        }
      }
    }

    if (!tenantId) {
      // For public endpoints or if tenant header not yet required
      next();
      return;
    }

    // Verify tenant exists and is active
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      res.status(404).json({ status: 'error', message: 'Tenant not found' });
      return;
    }

    if (!tenant.isActive) {
      res.status(403).json({ status: 'error', message: 'Tenant account is suspended' });
      return;
    }

    req.tenantId = tenant.id;
    next();
  } catch (error) {
    next(error);
  }
}

// Utility middleware to force tenant ID presence on protected routes
export function requireTenant(req: Request, res: Response, next: NextFunction): void {
  if (!req.tenantId) {
    res.status(400).json({
      status: 'error',
      message: 'Bad Request: Tenant identification (X-Tenant-ID) header is missing',
    });
    return;
  }
  next();
}
