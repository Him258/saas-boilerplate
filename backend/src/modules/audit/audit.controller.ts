import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';

/**
 * Retrieves activity logs for the current tenant.
 * Super Admins can optionally retrieve all logs across the system.
 */
export async function getLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId, user } = req;
    
    if (!user) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const isSuperAdmin = user.roles.some((r) => r.name === 'Super Admin');
    
    // Scoping query: if Super Admin and no tenantId header, fetch all system logs.
    // Otherwise, restrict search strictly to current tenantId.
    const queryScope = isSuperAdmin && !tenantId 
      ? {} 
      : { tenantId: tenantId || 'SYSTEM' };

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: queryScope,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.activityLog.count({ where: queryScope }),
    ]);

    res.status(200).json({
      status: 'success',
      data: logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
