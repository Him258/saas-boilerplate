import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';
import { z } from 'zod';

const departmentSchema = z.object({
  name: z.string().min(2),
});

const teamSchema = z.object({
  name: z.string().min(2),
  departmentId: z.string().uuid(),
});

export async function createDepartment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = departmentSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const dept = await prisma.department.create({
      data: {
        name: data.name,
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: dept });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function getDepartments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const depts = await prisma.department.findMany({
      where: { tenantId },
      include: {
        _count: {
          select: { users: true, teams: true },
        },
      },
    });

    res.status(200).json({ status: 'success', data: depts });
  } catch (error) {
    next(error);
  }
}

export async function createTeam(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = teamSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Verify department belongs to this tenant
    const department = await prisma.department.findFirst({
      where: { id: data.departmentId, tenantId },
    });

    if (!department) {
      res.status(404).json({ status: 'error', message: 'Department not found' });
      return;
    }

    const team = await prisma.team.create({
      data: {
        name: data.name,
        departmentId: data.departmentId,
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: team });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function getTeams(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    const departmentId = req.query.departmentId as string;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const filter: any = { tenantId };
    if (departmentId) {
      filter.departmentId = departmentId;
    }

    const teams = await prisma.team.findMany({
      where: filter,
      include: {
        department: {
          select: { name: true },
        },
        _count: {
          select: { users: true },
        },
      },
    });

    res.status(200).json({ status: 'success', data: teams });
  } catch (error) {
    next(error);
  }
}
