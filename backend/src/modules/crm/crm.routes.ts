import { Router } from 'express';
import { getLeads, createLead, updateLead, deleteLead, getNotes, createNote, getTasks, createTask, updateTask } from './crm.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant, requireTenant } from '../../middleware/tenant';

const router = Router();

// Apply auth and tenant resolution middleware globally to all CRM routes
router.use(authenticate);
router.use(resolveTenant);
router.use(requireTenant);

// Leads CRUD
router.get('/leads', getLeads);
router.post('/leads', createLead);
router.put('/leads/:id', updateLead);
router.delete('/leads/:id', deleteLead);

// Lead Notes
router.get('/notes', getNotes);
router.post('/notes', createNote);

// Lead / Team Tasks
router.get('/tasks', getTasks);
router.post('/tasks', createTask);
router.put('/tasks/:id', updateTask);

export default router;
