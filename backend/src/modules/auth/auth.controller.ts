import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { z } from 'zod';

// Input Validation Schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  companyName: z.string().min(2),
  domain: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);

    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      res.status(400).json({ status: 'error', message: 'User with this email already exists' });
      return;
    }

    // 2. Create Tenant (Isolated Company Workspace)
    const tenant = await prisma.tenant.create({
      data: {
        name: data.companyName,
        domain: data.domain || data.companyName.toLowerCase().replace(/[^a-z0-9]/g, ''),
      },
    });

    // 3. Create Default Tenant Roles & Permissions
    const allPermissions = await prisma.permission.findMany();
    
    // Default Owner Role
    const ownerRole = await prisma.role.create({
      data: {
        name: 'Owner',
        description: 'Tenant owner with full workspace control',
        isSystem: true,
        tenantId: tenant.id,
        permissions: {
          connect: allPermissions.map((p) => ({ id: p.id })),
        },
      },
    });

    // Default Admin Role
    const adminRole = await prisma.role.create({
      data: {
        name: 'Admin',
        description: 'Tenant administrator',
        isSystem: true,
        tenantId: tenant.id,
        permissions: {
          connect: allPermissions.filter((p) => !p.action.startsWith('tenants:')).map((p) => ({ id: p.id })),
        },
      },
    });

    // Default Staff Role
    const staffRole = await prisma.role.create({
      data: {
        name: 'Staff',
        description: 'Regular staff member',
        isSystem: true,
        tenantId: tenant.id,
        permissions: {
          connect: allPermissions
            .filter((p) => p.action.endsWith(':read') || p.action.startsWith('ai:use'))
            .map((p) => ({ id: p.id })),
        },
      },
    });

    // 4. Create Owner User
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        tenantId: tenant.id,
        isVerified: false, // Email verification required
        roles: {
          connect: { id: ownerRole.id },
        },
      },
    });

    // 5. Create Default Branch for Tenant
    await prisma.branch.create({
      data: {
        name: 'Main Head Office',
        tenantId: tenant.id,
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: 'tenant.register',
        description: `Tenant ${tenant.name} registered by user ${user.email}`,
        tenantId: tenant.id,
        userId: user.id,
      },
    });

    res.status(201).json({
      status: 'success',
      message: 'Registration successful. Please verify your email.',
      data: {
        userId: user.id,
        tenantId: tenant.id,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: {
        roles: {
          include: {
            permissions: true,
          },
        },
        tenant: true,
      },
    });

    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      res.status(401).json({ status: 'error', message: 'Invalid email or password' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ status: 'error', message: 'Your account has been deactivated' });
      return;
    }

    // Verify tenant if user belongs to one
    if (user.tenant && !user.tenant.isActive) {
      res.status(403).json({ status: 'error', message: 'Your company workspace is suspended' });
      return;
    }

    // Generate tokens
    const userPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      email: user.email,
    };

    // Create session record
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: '', // filled below
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      },
    });

    const accessToken = generateAccessToken(userPayload);
    const refreshToken = generateRefreshToken({ ...userPayload, sessionId: session.id });

    // Update session token hash in DB
    const tokenHash = await bcrypt.hash(refreshToken, 10);
    await prisma.session.update({
      where: { id: session.id },
      data: { token: tokenHash },
    });

    // Set HttpOnly Cookie for Refresh Token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: 'auth.login',
        description: `User ${user.email} successfully logged in`,
        tenantId: user.tenantId,
        userId: user.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      accessToken,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        tenantId: user.tenantId,
        tenant: user.tenant ? { id: user.tenant.id, name: user.tenant.name } : null,
        roles: user.roles.map((r) => ({
          name: r.name,
          permissions: r.permissions.map((p) => p.action),
        })),
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      res.status(401).json({ status: 'error', message: 'Unauthorized: Missing refresh token' });
      return;
    }

    const decoded = verifyRefreshToken(token);

    // Verify session in database
    const session = await prisma.session.findUnique({
      where: { id: decoded.sessionId },
      include: {
        user: {
          include: {
            roles: {
              include: {
                permissions: true,
              },
            },
            tenant: true,
          },
        },
      },
    });

    if (!session || session.isRevoked || new Date() > session.expiresAt) {
      res.status(401).json({ status: 'error', message: 'Unauthorized: Session expired or revoked' });
      return;
    }

    // Generate new Access and Refresh tokens (rotation)
    const userPayload = {
      userId: session.user.id,
      tenantId: session.user.tenantId,
      email: session.user.email,
    };

    const newAccessToken = generateAccessToken(userPayload);
    const newRefreshToken = generateRefreshToken({ ...userPayload, sessionId: session.id });

    // Update session token hash
    const tokenHash = await bcrypt.hash(newRefreshToken, 10);
    await prisma.session.update({
      where: { id: session.id },
      data: { token: tokenHash },
    });

    // Set cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      status: 'success',
      accessToken: newAccessToken,
    });
  } catch (error) {
    res.status(401).json({ status: 'error', message: 'Unauthorized: Refresh token invalid' });
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const decoded = verifyRefreshToken(token);
        // Revoke session in DB
        await prisma.session.update({
          where: { id: decoded.sessionId },
          data: { isRevoked: true },
        });
      } catch (err) {
        // Suppress errors during token verification on logout
      }
    }

    // Clear client cookie
    res.clearCookie('refreshToken');
    res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        roles: {
          include: {
            permissions: true,
          },
        },
        tenant: true,
      },
    });

    if (!user) {
      res.status(404).json({ status: 'error', message: 'User not found' });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        tenantId: user.tenantId,
        tenant: user.tenant ? { id: user.tenant.id, name: user.tenant.name } : null,
        roles: user.roles.map((r) => ({
          name: r.name,
          permissions: r.permissions.map((p) => p.action),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}

