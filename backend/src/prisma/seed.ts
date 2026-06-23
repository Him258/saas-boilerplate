import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const permissions = [
  // User Management
  { action: 'users:read', description: 'Read users list and profiles' },
  { action: 'users:create', description: 'Create new users' },
  { action: 'users:update', description: 'Update existing users' },
  { action: 'users:delete', description: 'Delete users' },

  // Branch Management
  { action: 'branches:read', description: 'Read branch details' },
  { action: 'branches:create', description: 'Create new branches' },
  { action: 'branches:update', description: 'Update branch settings' },
  { action: 'branches:delete', description: 'Delete branches' },

  // Role & Permissions Management
  { action: 'roles:read', description: 'View roles and permissions' },
  { action: 'roles:create', description: 'Create custom roles' },
  { action: 'roles:update', description: 'Edit custom roles and permissions' },
  { action: 'roles:delete', description: 'Delete custom roles' },

  // Tenant/Company Management
  { action: 'tenants:read', description: 'View tenant details' },
  { action: 'tenants:update', description: 'Update tenant details and billing' },

  // Settings
  { action: 'settings:read', description: 'Read general settings' },
  { action: 'settings:update', description: 'Update settings and configurations' },

  // Audit & Logs
  { action: 'audit:read', description: 'Read activity logs, login logs, and error logs' },

  // AI Module
  { action: 'ai:use', description: 'Use AI feature sets and tokens' },
  { action: 'ai:settings', description: 'Modify AI models and config settings' },
];

async function main() {
  console.log('🌱 Starting Database Seeding...');

  // 1. Seed Permissions
  console.log('Seeding Permissions...');
  const upsertedPermissions = [];
  for (const perm of permissions) {
    const p = await prisma.permission.upsert({
      where: { action: perm.action },
      update: { description: perm.description },
      create: { action: perm.action, description: perm.description },
    });
    upsertedPermissions.push(p);
  }
  console.log(`✅ Upserted ${upsertedPermissions.length} permissions.`);

  // 2. Seed Super Admin Role
  console.log('Seeding Global Roles...');
  let superAdminRole = await prisma.role.findFirst({
    where: { name: 'Super Admin', tenantId: null },
  });

  if (!superAdminRole) {
    superAdminRole = await prisma.role.create({
      data: {
        name: 'Super Admin',
        description: 'System-wide Super Administrator with unrestricted access',
        isSystem: true,
        tenantId: null, // Global
        permissions: {
          connect: upsertedPermissions.map((p) => ({ id: p.id })),
        },
      },
    });
    console.log('✅ Created Super Admin Role.');
  } else {
    // Sync permissions in case any were added
    await prisma.role.update({
      where: { id: superAdminRole.id },
      data: {
        permissions: {
          set: upsertedPermissions.map((p) => ({ id: p.id })),
        },
      },
    });
    console.log('✅ Synced Super Admin Role permissions.');
  }

  // 3. Create a Default Super Admin User (only if it doesn't exist)
  const defaultAdminEmail = 'admin@kiaan.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: defaultAdminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('KiaanAdminPass2026', 10);
    const superAdminUser = await prisma.user.create({
      data: {
        email: defaultAdminEmail,
        password: hashedPassword,
        firstName: 'System',
        lastName: 'Admin',
        isVerified: true,
        roles: {
          connect: { id: superAdminRole.id },
        },
      },
    });
    console.log(`✅ Created Default Super Admin User: ${superAdminUser.email}`);
  } else {
    console.log('ℹ️ Default Super Admin User already exists.');
  }

  // 4. Seed Subscription Plans
  console.log('Seeding Subscription Plans...');
  const plans = [
    {
      name: 'Free Starter',
      description: 'Free tier for small startups or personal projects',
      price: 0.0,
      currency: 'USD',
      interval: 'month',
      features: { maxUsers: 3, maxBranches: 1, aiTokensLimit: 5000 },
    },
    {
      name: 'Growth Pack',
      description: 'Standard tier for growing businesses and teams',
      price: 49.0,
      currency: 'USD',
      interval: 'month',
      features: { maxUsers: 15, maxBranches: 3, aiTokensLimit: 50000 },
    },
    {
      name: 'Enterprise Suite',
      description: 'Full unrestricted tier for heavy-duty corporate usage',
      price: 199.0,
      currency: 'USD',
      interval: 'month',
      features: { maxUsers: 999, maxBranches: 99, aiTokensLimit: 500000 },
    },
  ];

  for (const plan of plans) {
    const existingPlan = await prisma.plan.findFirst({
      where: { name: plan.name },
    });
    if (!existingPlan) {
      await prisma.plan.create({
        data: {
          name: plan.name,
          description: plan.description,
          price: plan.price,
          currency: plan.currency,
          interval: plan.interval,
          features: JSON.stringify(plan.features),
        },
      });
      console.log(`✅ Created Plan: ${plan.name}`);
    } else {
      // Sync limits
      await prisma.plan.update({
        where: { id: existingPlan.id },
        data: {
          price: plan.price,
          features: JSON.stringify(plan.features),
          description: plan.description,
        },
      });
      console.log(`✅ Synced Plan: ${plan.name}`);
    }
  }

  console.log('🎉 Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
