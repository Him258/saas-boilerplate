import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';
import { z } from 'zod';

const leadSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'LOST', 'WON']).default('NEW'),
  source: z.string().optional().nullable(),
  customFields: z.record(z.any()).optional(),
});

const noteSchema = z.object({
  content: z.string().min(1),
  leadId: z.string().uuid(),
});

const taskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(), // ISO date string
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).default('PENDING'),
  leadId: z.string().uuid().optional().nullable(),
  assignedToId: z.string().uuid().optional().nullable(),
});

export async function getLeads(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const leads = await prisma.lead.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { notes: true, tasks: true },
        },
      },
    });

    const parsedLeads = leads.map((l) => ({
      ...l,
      customFields: l.customFields ? JSON.parse(l.customFields) : {},
    }));

    res.status(200).json({ status: 'success', data: parsedLeads });
  } catch (error) {
    next(error);
  }
}

export async function createLead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = leadSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        status: data.status,
        source: data.source,
        customFields: data.customFields ? JSON.stringify(data.customFields) : null,
        tenantId,
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        ...lead,
        customFields: lead.customFields ? JSON.parse(lead.customFields) : {},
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

export async function updateLead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { tenantId } = req;
    const data = leadSchema.partial().parse(req.body);

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const lead = await prisma.lead.findFirst({ where: { id, tenantId } });
    if (!lead) {
      res.status(404).json({ status: 'error', message: 'Lead not found' });
      return;
    }

    let customFieldsStr: string | null = lead.customFields;
    if (data.customFields) {
      const existing = lead.customFields ? JSON.parse(lead.customFields) : {};
      customFieldsStr = JSON.stringify({ ...existing, ...data.customFields });
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: {
        name: data.name ?? undefined,
        email: data.email ?? undefined,
        phone: data.phone ?? undefined,
        status: data.status ?? undefined,
        source: data.source ?? undefined,
        customFields: customFieldsStr,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        ...updated,
        customFields: updated.customFields ? JSON.parse(updated.customFields) : {},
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

export async function deleteLead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const lead = await prisma.lead.findFirst({ where: { id, tenantId } });
    if (!lead) {
      res.status(404).json({ status: 'error', message: 'Lead not found' });
      return;
    }

    await prisma.lead.delete({ where: { id } });
    res.status(200).json({ status: 'success', message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function createNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = noteSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Verify lead belongs to tenant
    const lead = await prisma.lead.findFirst({ where: { id: data.leadId, tenantId } });
    if (!lead) {
      res.status(404).json({ status: 'error', message: 'Associated Lead not found' });
      return;
    }

    const note = await prisma.note.create({
      data: {
        content: data.content,
        leadId: data.leadId,
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: note });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function getNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    const leadId = req.query.leadId as string;

    if (!tenantId || !leadId) {
      res.status(400).json({ status: 'error', message: 'Missing leadId query or tenant context' });
      return;
    }

    const notes = await prisma.note.findMany({
      where: { leadId, tenantId },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ status: 'success', data: notes });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = taskSchema.parse(req.body);
    const { tenantId } = req;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    // Verify lead belongs to tenant
    if (data.leadId) {
      const lead = await prisma.lead.findFirst({ where: { id: data.leadId, tenantId } });
      if (!lead) {
        res.status(404).json({ status: 'error', message: 'Associated Lead not found' });
        return;
      }
    }

    // Verify user belongs to tenant
    if (data.assignedToId) {
      const user = await prisma.user.findFirst({ where: { id: data.assignedToId, tenantId } });
      if (!user) {
        res.status(404).json({ status: 'error', message: 'Assigned User not found' });
        return;
      }
    }

    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        status: data.status,
        leadId: data.leadId || null,
        assignedToId: data.assignedToId || null,
        tenantId,
      },
    });

    res.status(201).json({ status: 'success', data: task });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}

export async function getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    const leadId = req.query.leadId as string;
    const userId = req.query.userId as string;

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const filter: any = { tenantId };
    if (leadId) filter.leadId = leadId;
    if (userId) filter.assignedToId = userId;

    const tasks = await prisma.task.findMany({
      where: filter,
      orderBy: { dueDate: 'asc' },
      include: {
        assignedTo: {
          select: { email: true, firstName: true, lastName: true },
        },
      },
    });

    res.status(200).json({ status: 'success', data: tasks });
  } catch (error) {
    next(error);
  }
}
export async function updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { tenantId } = req;
    const data = taskSchema.partial().parse(req.body);

    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const task = await prisma.task.findFirst({ where: { id, tenantId } });
    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        title: data.title ?? undefined,
        description: data.description ?? undefined,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        status: data.status ?? undefined,
        assignedToId: data.assignedToId ?? undefined,
      },
    });

    res.status(200).json({ status: 'success', data: updated });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}
