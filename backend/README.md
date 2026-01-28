# 🏋️‍♂️ GymPro+ Backend API

Premium gym management platform backend with subscription management, workout tracking, nutrition planning, payment processing, and real-time notifications.

## 🚀 Features

- **Multi-Gym Support**: Manage multiple gym locations with tenant isolation
- **User Management**: Admin, Manager, Instructor, Receptionist, and Member roles
- **Subscription System**: 30-day trial with automatic renewal (10,000 MZN/month)
- **Payment Integration**: M-Pesa, e-Mola, bank transfer, cash, card
- **Workout Management**: Exercise library, workout plans, progress tracking
- **Nutrition Planning**: Meal plans, macro tracking, dietary restrictions
- **QR Code Check-in**: Fast and secure gym access
- **Real-time Notifications**: Socket.IO for instant updates
- **Analytics & Reporting**: Revenue, retention, member insights
- **File Uploads**: Exercise videos, progress photos (Cloudinary)

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- npm or yarn

## 🔧 Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
```bash
cp .env.example .env
```

Edit `.env` and update the following required variables:
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: A secure random string for JWT signing
- Payment gateway credentials (M-Pesa, e-Mola)
- Cloudinary credentials for file uploads

3. **Setup MongoDB:**

If using MongoDB Atlas, make sure to:
- Whitelist your IP address
- Create a database user
- Update `MONGODB_URI` in `.env`

## 🏃 Running the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` (or your specified PORT).

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new member
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token

### Users 
- `GET /api/users` - List users (Admin/Manager)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

### Gyms
- `GET /api/gyms` - List gyms
- `POST /api/gyms` - Create gym (Admin)
- `GET /api/gyms/:id` - Get gym details
- `PUT /api/gyms/:id` - Update gym
- `DELETE /api/gyms/:id` - Delete gym (Admin)

### Check-in
- `POST /api/checkin` - Check-in to gym
- `PUT /api/checkin/:id/checkout` - Check-out
- `GET /api/checkin` - Get check-in history
- `GET /api/checkin/stats` - Get statistics

### Other Endpoints
- `/api/subscriptions` - Subscription management
- `/api/payments` - Payment processing
- `/api/workouts` - Workout management
- `/api/exercises` - Exercise library
- `/api/nutrition` - Nutrition plans
- `/api/progress` - Progress tracking
- `/api/analytics` - Analytics & reports
- `/api/notifications` - Notification management

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 👥 User Roles

- **admin**: Full system access
- **manager**: Gym-level management
- **instructor**: Workout and member management
- **receptionist**: Check-in and basic member info
- **member**: Personal dashboard and features

## 📊 Database Models

- **User**: User accounts and profiles
- **Gym**: Gym locations and settings
- **Subscription**: Member subscriptions
- **Payment**: Payment records
- **Exercise**: Exercise library
- **Workout**: Workout plans
- **NutritionPlan**: Nutrition plans
- **CheckIn**: Check-in records
- **Progress**: Progress tracking
- **Notification**: Notifications

## 🔄 Real-time Features

The API uses Socket.IO for real-time features:
- Member check-in notifications
- Payment updates
- Workout assignments
- System notifications

Connect to `http://localhost:5000` with Socket.IO client.

## 🧪 Testing

```bash
npm test
```

## 📝 Environment Variables

See `.env.example` for all available configuration options.

## 🤝 Contributing

This is a proprietary project. Unauthorized copying or distribution is prohibited.

## 📄 License

MIT

## 💬 Support

For support, contact support@gympro.co.mz
