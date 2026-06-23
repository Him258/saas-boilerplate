import { Router } from 'express';
import { getPlans, getSubscription, createCheckout, handleWebhook } from './billing.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant, requireTenant } from '../../middleware/tenant';

const router = Router();

// Webhook endpoint (must bypass global JSON parsers/auth in production if verifying raw signatures)
router.post('/webhook', handleWebhook);

// Protected routes
router.get('/plans', authenticate, resolveTenant, getPlans);
router.get('/subscription', authenticate, resolveTenant, requireTenant, getSubscription);
router.post('/checkout', authenticate, resolveTenant, requireTenant, createCheckout);

export default router;
