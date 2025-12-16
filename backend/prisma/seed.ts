import { PrismaClient, UserTier } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create premium tiers
  const monthlyTier = await prisma.premiumTier.upsert({
    where: { name: 'Monthly Premium' },
    update: {},
    create: {
      name: 'Monthly Premium',
      price: 9.99,
      currency: 'usd',
      durationDays: 30,
      features: [
        'Access to all premium articles',
        'Premium comment discussions',
        'Early access to new content',
        'Ad-free reading experience',
        'Priority customer support'
      ],
      isActive: true
    }
  });

  const yearlyTier = await prisma.premiumTier.upsert({
    where: { name: 'Yearly Premium' },
    update: {},
    create: {
      name: 'Yearly Premium',
      price: 99.99,
      currency: 'usd',
      durationDays: 365,
      features: [
        'Access to all premium articles',
        'Premium comment discussions',
        'Early access to new content',
        'Ad-free reading experience',
        'Priority customer support',
        'Exclusive member events',
        'Download content for offline reading'
      ],
      isActive: true
    }
  });

  // Create demo users
  const hashedPassword = await bcrypt.hash('password123', 12);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@premiumblog.com' },
    update: {},
    create: {
      email: 'demo@premiumblog.com',
      username: 'demo_user',
      password: hashedPassword,
      tier: 'FREE'
    }
  });

  const premiumUser = await prisma.user.upsert({
    where: { email: 'premium@premiumblog.com' },
    update: {},
    create: {
      email: 'premium@premiumblog.com',
      username: 'premium_member',
      password: hashedPassword,
      tier: 'PREMIUM'
    }
  });

  // Create sample blogs
  const freeBlog1 = await prisma.blog.create({
    data: {
      title: 'Getting Started with PremiumBlog',
      content: `Welcome to PremiumBlog! This platform offers both free and premium content to cater to all our readers.

In this guide, we'll walk you through the key features of our platform:

## Free Content
Everyone can access our free articles, which cover general topics, tutorials, and insights. These articles are perfect for getting started with new concepts and expanding your knowledge.

## Premium Content
Our premium content goes deeper. You'll find:
- In-depth tutorials and advanced guides
- Exclusive interviews with industry experts
- Detailed case studies and analysis
- Early access to new features and content

## Join the Community
Whether you choose free or premium, you're part of our community. Engage with authors and other readers through comments and discussions.

Start exploring today and discover the value that PremiumBlog can bring to your learning journey!`,
      isPremium: false,
      preview: 'Discover the key features of PremiumBlog and learn about our free and premium content offerings...',
      authorId: demoUser.id
    }
  });

  const premiumBlog1 = await prisma.blog.create({
    data: {
      title: 'Advanced React Patterns for Enterprise Applications',
      content: `This premium article explores advanced React patterns that are essential for building scalable, maintainable enterprise applications.

## The Challenge
As applications grow in complexity, maintaining clean, scalable code becomes increasingly difficult. In this comprehensive guide, we'll explore patterns that solve common enterprise challenges.

## Advanced Patterns Covered

### 1. Compound Components
Learn how to build flexible component APIs that allow consumers to customize behavior without sacrificing simplicity.

\`\`\`jsx
// Example of compound components pattern
<Tabs>
  <Tabs.List>
    <Tabs.Tab>Profile</Tabs.Tab>
    <Tabs.Tab>Settings</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel>
    <Profile />
  </Tabs.Panel>
  <Tabs.Panel>
    <Settings />
  </Tabs.Panel>
</Tabs>
\`\`\`

### 2. Render Props and Higher-Order Components
Understand when and how to use these patterns to share logic across components.

### 3. Custom Hooks for Complex State
Discover how to extract complex state logic into reusable custom hooks.

### 4. Error Boundaries and Recovery Strategies
Learn robust error handling patterns that provide excellent user experiences.

## Real-World Case Study
We'll walk through a real enterprise application that implements these patterns, showing how they solve actual business problems.

The complete implementation includes:
- Full source code examples
- Performance optimizations
- Testing strategies
- Migration guides from older patterns

This article provides the foundation you need to build enterprise-grade React applications that are maintainable, testable, and scalable.

*This is premium content. Subscribe to access the full article, including all code examples, implementation details, and the complete case study.*`,
      isPremium: true,
      preview: 'Explore advanced React patterns essential for enterprise applications, including compound components, render props, custom hooks, and error boundaries...',
      authorId: premiumUser.id
    }
  });

  const freeBlog2 = await prisma.blog.create({
    data: {
      title: 'JavaScript Fundamentals Every Developer Should Know',
      content: `JavaScript is the backbone of modern web development. Whether you're just starting out or looking to solidify your foundations, understanding these core concepts is essential.

## Variables and Data Types
Learn about let, const, and var, and when to use each. Understand primitive vs reference types.

## Functions and Scope
Master function declarations, expressions, arrow functions, and lexical scoping.

## Objects and Prototypes
Understand how objects work in JavaScript, prototype chain, and ES6 classes.

## Async Programming
Learn about callbacks, promises, async/await, and how to handle asynchronous operations effectively.

## DOM Manipulation
Master the Document Object Model and learn to create dynamic, interactive web pages.

## Modern JavaScript
Explore ES6+ features like destructuring, spread operator, template literals, and modules.

Each section includes practical examples and exercises to reinforce your learning.

Start with these fundamentals, and you'll have a solid foundation for any JavaScript framework or library.`,
      isPremium: false,
      preview: 'Master the essential JavaScript concepts every developer needs to know, from variables and functions to async programming...',
      authorId: demoUser.id
    }
  });

  const premiumBlog2 = await prisma.blog.create({
    data: {
      title: 'Microservices Architecture: Design Patterns and Best Practices',
      content: `Building scalable, maintainable microservices requires careful planning and the right architectural patterns.

## Understanding Microservices Architecture
Microservices architecture decomposes applications into small, independent services that communicate through well-defined APIs.

## Key Design Patterns

### 1. API Gateway Pattern
Centralized entry point for all client requests, providing:
- Request routing and composition
- Authentication and authorization
- Rate limiting and throttling
- Response caching and transformation

### 2. Circuit Breaker Pattern
Implement fault tolerance with circuit breakers that:
- Monitor service health
- Prevent cascade failures
- Provide fallback mechanisms
- Enable graceful degradation

### 3. Saga Pattern
Manage distributed transactions across microservices using:
- Event-driven choreography
- Command-based orchestration
- Compensating actions
- State management strategies

### 4. Event Sourcing Pattern
Build reliable audit trails and support complex business logic through:
- Immutable event logs
- Event replay capabilities
- Temporal queries
- State reconstruction

## Technology Stack Recommendations
- **API Gateway**: Kong, AWS API Gateway, or Envoy
- **Service Discovery**: Consul, Eureka, or Kubernetes
- **Communication**: gRPC, REST, or message queues
- **Data Management**: Database per service, CQRS patterns
- **Monitoring**: Prometheus, Grafana, Jaeger

## Implementation Strategy
We'll explore a complete implementation including:
- Service decomposition strategies
- Data consistency approaches
- Security considerations
- Performance optimization techniques
- Monitoring and observability

This premium guide includes detailed code examples, deployment strategies, and real-world case studies from production systems.

*Access the full article for complete code examples, deployment guides, and production-ready implementation patterns.*`,
      isPremium: true,
      preview: 'Learn microservices design patterns, including API Gateway, Circuit Breaker, Saga, and Event Sourcing with real-world implementation examples...',
      authorId: premiumUser.id
    }
  });

  // Create sample comments
  await prisma.comment.create({
    data: {
      content: 'Great introduction to the platform! Looking forward to exploring more content.',
      isPremium: false,
      blogId: freeBlog1.id,
      authorId: premiumUser.id
    }
  });

  await prisma.comment.create({
    data: {
      content: 'This is exactly what I was looking for to get started. Thank you for the clear explanations!',
      isPremium: false,
      blogId: freeBlog1.id,
      authorId: demoUser.id
    }
  });

  await prisma.comment.create({
    data: {
      content: 'The compound components pattern section was particularly insightful. This is why I love premium content!',
      isPremium: true,
      blogId: premiumBlog1.id,
      authorId: premiumUser.id
    }
  });

  await prisma.comment.create({
    data: {
      content: 'Can\'t wait to read this full article. The React patterns covered here are exactly what I need for my current project.',
      isPremium: false,
      blogId: premiumBlog1.id,
      authorId: demoUser.id
    }
  });

  // Create sample transaction for premium user
  await prisma.transaction.create({
    data: {
      amount: 9.99,
      currency: 'usd',
      status: 'COMPLETED',
      stripeId: 'pi_mock_transaction_123',
      userId: premiumUser.id
    }
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📊 Seeded data:');
  console.log(`- Premium tiers: ${await prisma.premiumTier.count()}`);
  console.log(`- Users: ${await prisma.user.count()}`);
  console.log(`  - Demo user: demo@premiumblog.com (FREE)`);
  console.log(`  - Premium user: premium@premiumblog.com (PREMIUM)`);
  console.log(`- Blogs: ${await prisma.blog.count()}`);
  console.log(`- Comments: ${await prisma.comment.count()}`);
  console.log(`- Transactions: ${await prisma.transaction.count()}`);
  console.log('\n🎯 Ready to test the premium access control system!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
