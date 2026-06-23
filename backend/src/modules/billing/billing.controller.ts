import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';

/**
 * Lists all available active subscription plans.
 */
export async function getPlans(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });
    const parsedPlans = plans.map(p => ({
      ...p,
      features: p.features ? JSON.parse(p.features) : {}
    }));
    res.status(200).json({ status: 'success', data: parsedPlans });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieves the current subscription details for a tenant.
 */
export async function getSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tenantId } = req;
    if (!tenantId) {
      res.status(400).json({ status: 'error', message: 'Tenant context is missing' });
      return;
    }

    const subscription = await prisma.subscription.findFirst({
      where: { tenantId, status: 'active' },
      include: { plan: true },
    });

    const parsedSub = subscription ? {
      ...subscription,
      plan: subscription.plan ? {
        ...subscription.plan,
        features: subscription.plan.features ? JSON.parse(subscription.plan.features) : {}
      } : null
    } : null;

    res.status(200).json({ status: 'success', data: parsedSub || null });
  } catch (error) {
    next(error);
  }
}

/**
 * Creates a mock checkout session or generates a payment redirect link (e.g. Stripe/Razorpay)
 */
export async function createCheckout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { planId } = req.body;
    const { tenantId } = req;

    if (!tenantId || !planId) {
      res.status(400).json({ status: 'error', message: 'Missing planId or tenant context' });
      return;
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || !plan.isActive) {
      res.status(404).json({ status: 'error', message: 'Selected plan is not active or does not exist' });
      return;
    }

    // Mock Session creation - In real app, you initialize Stripe checkout session:
    // const session = await stripe.checkout.sessions.create({ ... })
    
    console.log(`💳 Creating Stripe/Razorpay session for tenant ${tenantId} on plan ${plan.name}`);

    // Returning a mock success url to simulate checkout redirection
    res.status(200).json({
      status: 'success',
      message: 'Checkout session created successfully (Stripe Mock)',
      checkoutUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard?checkout_status=success&plan_id=${plan.id}`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handle Stripe / Razorpay Webhooks to automate billing updates
 */
export async function handleWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // In real app, check Stripe signatures:
    // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    const event = req.body;

    console.log(`🔔 Webhook received event: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const tenantId = session.metadata?.tenantId;
        const planId = session.metadata?.planId;

        if (tenantId && planId) {
          const plan = await prisma.plan.findUnique({ where: { id: planId } });
          if (plan) {
            // Upsert / update active subscription for tenant
            await prisma.subscription.create({
              data: {
                tenantId,
                planId,
                status: 'active',
                pricePaid: plan.price,
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
                stripeSubscriptionId: session.subscription,
                stripeCustomerId: session.customer,
              },
            });
            console.log(`✅ Subscription activated for tenant ${tenantId}`);
          }
        }
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const subId = subscription.id;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subId },
          data: { status: 'canceled' },
        });
        console.log(`🚫 Subscription canceled for stripe ID ${subId}`);
        break;
      }

      default:
        console.log(`ℹ️ Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
}
