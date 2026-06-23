import { Router } from 'express';
import { getLogs } from './audit.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant } from '../../middleware/tenant';
import { authorize } from '../../middleware/rbac';

const router = Router();

// Retrieve activity logs (Requires audit:read permission)
router.get(
  '/',
  authenticate,
  resolveTenant,
  authorize(['audit:read']),
  getLogs
);

export default router;
