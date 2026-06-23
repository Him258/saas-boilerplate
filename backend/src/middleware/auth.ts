import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../prisma/client';

// Extend Express Request type to include user details
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        tenantId: string | null;
        roles: {
          id: string;
          name: string;
          permissions: string[];
        }[];
      };
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ status: 'error', message: 'Unauthorized: Missing or invalid token format' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    // Fetch user from DB with roles and associated permissions
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        roles: {
          include: {
            permissions: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ status: 'error', message: 'Unauthorized: User is inactive or does not exist' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles.map((role) => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions.map((p) => p.action),
      })),
    };

    next();
  } catch (error: any) {
    res.status(401).json({
      status: 'error',
      message: 'Unauthorized: Token is expired or invalid',
      error: error.message,
    });
  }
}
