import {
  PrismaClient,
  UserRole,
  UserTier,
  SubscriptionStatus,
} from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('🌱 Starting database seeding...');

  console.log('Creating users...');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashPassword('admin123'),
      role: UserRole.ADMIN,
      tier: UserTier.ENTERPRISE,
      bio: 'System administrator with full access',
    },
  });

  const premiumUser = await prisma.user.upsert({
    where: { email: 'premium@example.com' },
    update: {},
    create: {
      email: 'premium@example.com',
      name: 'Premium User',
      password: hashPassword('premium123'),
      role: UserRole.USER,
      tier: UserTier.PREMIUM,
      bio: 'Premium subscriber with access to exclusive content',
    },
  });

  const basicUser = await prisma.user.upsert({
    where: { email: 'basic@example.com' },
    update: {},
    create: {
      email: 'basic@example.com',
      name: 'Basic User',
      password: hashPassword('basic123'),
      role: UserRole.USER,
      tier: UserTier.BASIC,
      bio: 'Basic subscriber',
    },
  });

  const freeUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Free User',
      password: hashPassword('user123'),
      role: UserRole.USER,
      tier: UserTier.FREE,
      bio: 'Free tier user',
    },
  });

  console.log('Creating categories...');
  const techCategory = await prisma.category.upsert({
    where: { slug: 'technology' },
    update: {},
    create: {
      name: 'Technology',
      slug: 'technology',
      description:
        'Articles about technology, programming, and software development',
    },
  });

  const lifestyleCategory = await prisma.category.upsert({
    where: { slug: 'lifestyle' },
    update: {},
    create: {
      name: 'Lifestyle',
      slug: 'lifestyle',
      description: 'Life tips, wellness, and personal development',
    },
  });

  await prisma.category.upsert({
    where: { slug: 'business' },
    update: {},
    create: {
      name: 'Business',
      slug: 'business',
      description: 'Business insights, entrepreneurship, and finance',
    },
  });

  console.log('Creating blogs...');
  const blog1 = await prisma.blog.create({
    data: {
      title: 'Getting Started with TypeScript',
      slug: 'getting-started-with-typescript',
      content:
        'TypeScript is a powerful superset of JavaScript that adds static typing...',
      excerpt:
        'Learn the basics of TypeScript and why it matters for modern development',
      published: true,
      isPremium: false,
      authorId: adminUser.id,
      categoryId: techCategory.id,
      publishedAt: new Date(),
    },
  });

  const blog2 = await prisma.blog.create({
    data: {
      title: 'Advanced React Patterns',
      slug: 'advanced-react-patterns',
      content:
        'Discover advanced patterns in React including render props, HOCs, and custom hooks...',
      excerpt:
        'Master advanced React patterns for building scalable applications',
      published: true,
      isPremium: true,
      authorId: premiumUser.id,
      categoryId: techCategory.id,
      publishedAt: new Date(),
    },
  });

  await prisma.blog.create({
    data: {
      title: 'Productivity Tips for Developers',
      slug: 'productivity-tips-for-developers',
      content:
        'Maximize your productivity with these proven tips and techniques...',
      excerpt: 'Simple yet effective productivity hacks for developers',
      published: true,
      isPremium: false,
      authorId: basicUser.id,
      categoryId: lifestyleCategory.id,
      publishedAt: new Date(),
    },
  });

  console.log('Creating comments...');
  await prisma.comment.create({
    data: {
      content: 'Great article! Very helpful for beginners.',
      authorId: freeUser.id,
      blogId: blog1.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'This is exactly what I needed. Thanks for sharing!',
      authorId: basicUser.id,
      blogId: blog2.id,
    },
  });

  console.log('Creating subscriptions...');
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  await prisma.subscription.create({
    data: {
      userId: premiumUser.id,
      tier: UserTier.PREMIUM,
      status: SubscriptionStatus.ACTIVE,
      endDate: futureDate,
    },
  });

  await prisma.subscription.create({
    data: {
      userId: basicUser.id,
      tier: UserTier.BASIC,
      status: SubscriptionStatus.ACTIVE,
      endDate: futureDate,
    },
  });

  console.log('Creating premium access features...');
  const premiumFeatures = [
    { feature: 'premium_content', tier: UserTier.PREMIUM },
    { feature: 'premium_content', tier: UserTier.ENTERPRISE },
    { feature: 'advanced_analytics', tier: UserTier.PREMIUM },
    { feature: 'advanced_analytics', tier: UserTier.ENTERPRISE },
    { feature: 'priority_support', tier: UserTier.PREMIUM },
    { feature: 'priority_support', tier: UserTier.ENTERPRISE },
    { feature: 'api_access', tier: UserTier.ENTERPRISE },
    { feature: 'custom_branding', tier: UserTier.ENTERPRISE },
    { feature: 'unlimited_blogs', tier: UserTier.PREMIUM },
    { feature: 'unlimited_blogs', tier: UserTier.ENTERPRISE },
  ];

  for (const feature of premiumFeatures) {
    await prisma.premiumAccess.upsert({
      where: {
        feature_tier: {
          feature: feature.feature,
          tier: feature.tier,
        },
      },
      update: {},
      create: feature,
    });
  }

  console.log('✅ Database seeding completed successfully!');
  console.log('\nTest accounts created:');
  console.log('- Admin: admin@example.com / admin123');
  console.log('- Premium User: premium@example.com / premium123');
  console.log('- Basic User: basic@example.com / basic123');
  console.log('- Free User: user@example.com / user123');
}

main()
  .catch(e => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
