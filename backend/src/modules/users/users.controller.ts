import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../prisma/client';
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  roleId: z.string().uuid(),
  branchId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
  teamId: z.string().uuid().optional(),
});

const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  roleId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
  teamId: z.string().uuid().optional(),
});

export async function getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const { branchId, departmentId, teamId } = req.query;

    const filter: any = { tenantId };
    if (branchId) filter.branchId = branchId as string;
    if (departmentId) filter.departmentId = departmentId as string;
    if (teamId) filter.teamId = teamId as string;

    const users = await prisma.user.findMany({
      where: filter,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        team: { select: { id: true, name: true } },
        roles: { select: { id: true, name: true } },
      },
    });

    res.status(200).json({ status: 'success', data: users });
  } catch (error) {
    next(error);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = createUserSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Check unique email globally
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      res.status(400).json({ status: 'error', message: 'Email already exists' });
      return;
    }

    // Verify role belongs to tenant
    const role = await prisma.role.findFirst({
      where: { id: data.roleId, tenantId },
    });
    if (!role) {
      res.status(404).json({ status: 'error', message: 'Assigned Role not found' });
      return;
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        tenantId,
        branchId: data.branchId || null,
        departmentId: data.departmentId || null,
        teamId: data.teamId || null,
        roles: {
          connect: { id: role.id },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        id: newUser.id,
        email: newUser.email,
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

export async function updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { tenantId } = req;
    const data = updateUserSchema.parse(req.body);

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Verify user belongs to tenant
    const user = await prisma.user.findFirst({
      where: { id, tenantId },
    });

    if (!user) {
      res.status(404).json({ status: 'error', message: 'User not found' });
      return;
    }

    const updateData: any = {};
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.branchId !== undefined) updateData.branchId = data.branchId;
    if (data.departmentId !== undefined) updateData.departmentId = data.departmentId;
    if (data.teamId !== undefined) updateData.teamId = data.teamId;

    if (data.roleId) {
      // Re-assign role: disconnect old roles and connect new one
      const role = await prisma.role.findFirst({ where: { id: data.roleId, tenantId } });
      if (!role) {
        res.status(404).json({ status: 'error', message: 'Role not found' });
        return;
      }
      updateData.roles = {
        set: [{ id: role.id }],
      };
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({ status: 'success', data: { id: updatedUser.id } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Soft delete / deactivate user
    await prisma.user.updateMany({
      where: { id, tenantId },
      data: { isActive: false },
    });

    res.status(200).json({ status: 'success', message: 'User deactivated successfully' });
  } catch (error) {
    next(error);
  }
}

export async function getRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    
    const roles = await prisma.role.findMany({
      where: {
        OR: [
          { tenantId },
          { tenantId: null }
        ]
      },
      select: {
        id: true,
        name: true,
        description: true,
      }
    });

    res.status(200).json({ status: 'success', data: roles });
  } catch (error) {
    next(error);
  }
}
