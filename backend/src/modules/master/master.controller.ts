import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(2),
  type: z.string().min(2),
});

const tagSchema = z.object({
  name: z.string().min(1),
  color: z.string().optional(),
});

// Static list of locations for boilerplate convenience
const locationData = [
  {
    country: 'India',
    code: 'IN',
    states: [
      { name: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur'] },
      { name: 'Karnataka', cities: ['Bengaluru', 'Mysuru', 'Mangaluru'] },
      { name: 'Delhi', cities: ['New Delhi', 'Dwarka'] },
    ],
  },
  {
    country: 'United States',
    code: 'US',
    states: [
      { name: 'California', cities: ['Los Angeles', 'San Francisco', 'San Diego'] },
      { name: 'New York', cities: ['New York City', 'Buffalo', 'Rochester'] },
      { name: 'Texas', cities: ['Houston', 'Austin', 'Dallas'] },
    ],
  },
];

export async function getLocations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.status(200).json({ status: 'success', data: locationData });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    const type = req.query.type as string;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const filter: any = { tenantId };
    if (type) {
      filter.type = type;
    }

    const categories = await prisma.category.findMany({
      where: filter,
      orderBy: { name: 'asc' },
    });

    res.status(200).json({ status: 'success', data: categories });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = categorySchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const category = await prisma.category.create({
      data: {
        name: data.name,
        type: data.type,
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: category });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function getTags(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const tags = await prisma.tag.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });

    res.status(200).json({ status: 'success', data: tags });
  } catch (error) {
    next(error);
  }
}

export async function createTag(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = tagSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const tag = await prisma.tag.create({
      data: {
        name: data.name,
        color: data.color || '#9333ea', // default purple color hex
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: tag });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}
