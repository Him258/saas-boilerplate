import { Router } from 'express';
import { getLocations, getCategories, createCategory, getTags, createTag } from './master.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant, requireTenant } from '../../middleware/tenant';

const router = Router();

// Location lists can be accessed publically (e.g. on landing pages / workspace onboarding dropdowns)
router.get('/locations', getLocations);

// Categories & Tags routes are restricted per Tenant isolation rules
router.get('/categories', authenticate, resolveTenant, requireTenant, getCategories);
router.post('/categories', authenticate, resolveTenant, requireTenant, createCategory);
router.get('/tags', authenticate, resolveTenant, requireTenant, getTags);
router.post('/tags', authenticate, resolveTenant, requireTenant, createTag);

export default router;
