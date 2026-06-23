import { Router } from 'express';
import { generateText } from './ai.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant, requireTenant } from '../../middleware/tenant';
import { authorize } from '../../middleware/rbac';

const router = Router();

// Text generation prompt route (Requires ai:use permission)
router.post(
  '/generate',
  authenticate,
  resolveTenant,
  requireTenant,
  authorize(['ai:use']),
  generateText
);

export default router;
