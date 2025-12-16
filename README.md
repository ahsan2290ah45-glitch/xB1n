# Premium Blog Platform

A full-stack blog platform with premium access control, featuring subscription tiers, premium content restrictions, and mock payment processing.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based auth with secure password hashing
- **Premium Access Control**: Tier-based content restrictions (FREE/PREMIUM)
- **Blog Management**: Create, read, update, delete blogs with premium flags
- **Comment System**: Comments with premium access control
- **Subscription System**: Mock payment processing with Stripe integration ready
- **Premium Preview**: Non-premium users see teasers for premium content

### Premium Features
- **Exclusive Content**: Premium-only articles and tutorials
- **Premium Comments**: Access to premium comment discussions
- **Early Access**: Priority access to new content
- **User Dashboard**: Premium status indicator and content management
- **Transaction History**: Track subscription payments and upgrades

## 🏗️ Architecture

### Backend (Node.js + Express + TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with middleware protection
- **Payment Processing**: Mock payment service (easily replaceable with Stripe)
- **API Routes**: RESTful endpoints with validation and error handling

### Frontend (React + Next.js + TypeScript)
- **Styling**: Tailwind CSS with custom premium-themed components
- **State Management**: React Context API for authentication
- **Form Handling**: React Hook Form with validation
- **API Integration**: Axios with interceptors for authentication

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+
- Git

## 🛠️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb premium_blog_db

# Copy environment variables
cd backend
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/premium_blog_db"
```

### 3. Database Migration and Seeding

```bash
cd backend

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed with sample data (optional)
npm run prisma:seed
```

### 4. Start the Application

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## 🧪 Testing the Premium Access Control

### Test Accounts (after seeding)
- **Free User**: demo@premiumblog.com / password123
- **Premium User**: premium@premiumblog.com / password123

### Test Scenarios

#### 1. **Non-Premium User Experience**
1. Login with demo@premiumblog.com
2. Browse blogs - notice premium content shows as "Preview"
3. Try to view premium blog - should show subscription prompt
4. Access to comments restricted on premium content

#### 2. **Premium User Experience**
1. Login with premium@premiumblog.com
2. Full access to all content including premium articles
3. Can view and create premium comments
4. Premium badge displayed in header

#### 3. **Upgrade Flow Test**
1. Login as free user
2. Navigate to /subscription
3. Select a premium tier
4. Use mock payment (any card number works)
5. User tier should upgrade to PREMIUM
6. Full access to premium content unlocked

#### 4. **Access Control Test**
1. Create premium blog post
2. Logout and login as free user
3. Attempt to access premium content
4. Should receive 403 error and subscription prompt

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh JWT token

### Blogs
- `GET /api/blogs` - List all blogs (with premium filtering)
- `GET /api/blogs/:id` - Get single blog (with premium access control)
- `POST /api/blogs` - Create blog (authenticated users)
- `PUT /api/blogs/:id` - Update blog (author only)
- `DELETE /api/blogs/:id` - Delete blog (author only)

### Comments
- `GET /api/comments/blog/:blogId` - Get comments for blog
- `POST /api/comments` - Create comment (with premium restrictions)
- `PUT /api/comments/:id` - Update comment (author only)
- `DELETE /api/comments/:id` - Delete comment (author or blog author)

### Subscription
- `GET /api/subscription/tiers` - Get available premium tiers
- `GET /api/subscription/status` - Get user subscription status
- `POST /api/subscription/upgrade` - Create payment intent
- `POST /api/subscription/confirm-payment` - Confirm payment and upgrade
- `GET /api/subscription/transactions` - Get user transactions

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Express-validator for request validation
- **CORS Protection**: Configured for frontend domain
- **Helmet Security**: Security headers for Express

## 💳 Payment Integration

The platform includes a mock payment service that can be easily replaced with Stripe:

```typescript
// Replace in backend/src/services/payment.ts
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});
```

To enable real Stripe payments:
1. Set `STRIPE_SECRET_KEY` in environment variables
2. Configure webhook endpoints
3. Update frontend to use Stripe Elements
4. Remove mock payment logic

## 🎨 Customization

### Styling
- Tailwind CSS configuration in `frontend/tailwind.config.js`
- Custom components in `frontend/src/components/`
- Global styles in `frontend/src/styles/globals.css`

### Premium Tiers
Modify `backend/prisma/seed.ts` to customize:
- Pricing and duration
- Feature lists
- Tier names

### Content Restrictions
- Toggle `isPremium` flag on blogs and comments
- Modify middleware in `backend/src/middleware/auth.ts`
- Update preview logic in frontend components

## 🚦 Error Handling

- **400 Bad Request**: Validation errors, invalid input
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Premium access required
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server errors with detailed logging

## 📱 Responsive Design

The frontend is fully responsive with:
- Mobile-first Tailwind CSS classes
- Responsive navigation and layouts
- Touch-friendly interfaces
- Optimized for all screen sizes

## 🔄 Development Workflow

1. **Backend Development**:
   ```bash
   cd backend
   npm run dev  # Hot reload with nodemon
   ```

2. **Frontend Development**:
   ```bash
   cd frontend
   npm run dev  # Next.js hot reload
   ```

3. **Database Changes**:
   ```bash
   cd backend
   npx prisma migrate dev  # Create and apply migration
   npx prisma generate     # Update Prisma client
   ```

4. **Testing**:
   - Manual testing with provided test accounts
   - API testing with Postman or curl
   - Browser testing for frontend functionality

## 📊 Database Schema

The application uses the following main entities:
- **Users**: Authentication and tier information
- **Blogs**: Articles with premium flags and previews
- **Comments**: User comments with premium restrictions
- **Transactions**: Payment records and subscription history
- **PremiumTiers**: Available subscription options

## 🎯 Next Steps

Potential enhancements:
- Email notifications for new premium content
- Advanced user roles and permissions
- Content categorization and search
- Social features (likes, shares, follows)
- Analytics dashboard for authors
- Mobile app with React Native
- Real-time notifications
- Advanced payment options (annual, multi-user)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
