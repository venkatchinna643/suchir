# Suchirs Connect - Employee Management MVP

A production-ready employee management system built with Next.js, Firebase, and PWA capabilities. Features include attendance tracking, leave management, announcements, and comprehensive admin controls.

## 🚀 Features

### Core Functionality
- **Role-based Authentication** - Email/password with admin and employee roles
- **Employee Directory** - Complete CRUD operations with filtering and search
- **Attendance Tracking** - Single daily punch in/out with geolocation and timestamps
- **Leave Management** - Request, approve/reject leaves with balance tracking
- **Announcements** - Targeted messaging with read receipts
- **Admin Dashboard** - Comprehensive management tools and analytics
- **PWA Support** - Installable with offline capabilities

### Technical Features
- **Next.js 13+** with App Router and TypeScript
- **Firebase Integration** - Auth, Firestore, Storage, Cloud Messaging
- **Real-time Updates** - Live data synchronization
- **Responsive Design** - Mobile-first with shadcn/ui components
- **Security** - Row-level security with Firestore rules
- **Audit Logging** - Track all administrative actions

## 📋 Prerequisites

- Node.js 18+ and npm/pnpm
- Firebase project with Auth, Firestore, and Storage enabled
- Git repository on GitHub (for deployment)

## 🛠️ Setup Instructions

### 1. Local Development

```bash
# Clone and install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Add your Firebase configuration to .env.local
# Get these values from Firebase Console > Project Settings > Web App
```

### 2. Firebase Configuration

1. Create a new Firebase project at https://console.firebase.google.com
2. Enable Authentication (Email/Password provider)
3. Create Firestore database in production mode
4. Enable Storage
5. Get your web app configuration and add to `.env.local`:

```env
NEXT_PUBLIC_FB_API_KEY=your_api_key
NEXT_PUBLIC_FB_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FB_PROJECT_ID=your_project_id
NEXT_PUBLIC_FB_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FB_SENDER_ID=your_sender_id
NEXT_PUBLIC_FB_APP_ID=your_app_id
```

### 3. Firestore Security Rules

Copy the contents of `firebase.rules` to your Firestore Rules in the Firebase Console:

```bash
# In Firebase Console:
# Firestore Database > Rules > Paste contents of firebase.rules > Publish
```

### 4. Seed Demo Data

```bash
# Start development server first
npm run dev

# In another terminal, seed the database with demo data
npx tsx scripts/seed.ts
```

### 5. Create Admin User

```bash
# In Firebase Console > Authentication > Add user
# Email: admin@company.com
# Password: password123

# Then in Firestore > profiles > [user-uid]
# Update the role field to 'admin'
```

## 🚀 Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📱 Demo Accounts

After seeding the database, you can use these demo accounts:

- **Admin**: admin@company.com / password123
- **Employee**: employee@company.com / password123

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Environment Variables for Production

Ensure all `NEXT_PUBLIC_*` variables are set in your deployment environment.

## 🏗️ Project Structure

```
├── app/                    # Next.js 13+ App Router
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── profile/           # User profile
│   ├── attendance/        # Attendance tracking
│   ├── leaves/           # Leave management
│   ├── announcements/    # Company announcements
│   └── admin/            # Admin-only pages
├── components/           # Reusable components
│   ├── layout/          # Navigation and layout
│   ├── dashboard/       # Dashboard widgets
│   └── ui/              # shadcn/ui components
├── lib/                 # Core utilities
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Helper functions
│   ├── firebase.ts     # Firebase configuration
│   ├── auth.ts         # Authentication context
│   └── types.ts        # TypeScript definitions
├── scripts/            # Database seeding scripts
├── firebase.rules      # Firestore security rules
└── public/            # Static assets and PWA files
```

## 🔒 Security Features

- **Row-level security** with Firestore rules
- **Role-based access control** for admin features
- **Input validation** with Zod schemas
- **Audit logging** for administrative actions
- **Geolocation privacy** - optional and user-controlled

## 📊 Data Models

### Core Collections

- `profiles/{uid}` - User profiles with role and organizational data
- `units/{id}` - Organizational units
- `departments/{id}` - Departments within units
- `attendance/{uid}/days/{date}` - Daily attendance records
- `leaves/{id}` - Leave requests and approvals
- `leaveTypes/{id}` - Available leave types and quotas
- `leaveBalances/{uid}/{typeId}` - User leave balances
- `announcements/{id}` - Company announcements
- `auditLogs/{id}` - Administrative action logs

## 🛡️ Firebase Rules Summary

- Users can read/update their own profiles
- Only admins can create/delete profiles
- Attendance records are user-specific with admin override
- Leave requests follow approval workflow
- Announcements support role/unit targeting
- All operations logged for audit trail

## 🔄 Business Logic

### Attendance
- One punch in/out cycle per day
- Optional geolocation capture
- Admin override with reason tracking
- Server-side timestamp validation

### Leave Management
- Business day calculations
- Balance validation before approval
- Multi-level approval ready (currently single-level)
- Automatic balance updates on approval

### Announcements
- Flexible targeting (unit, role, or everyone)
- Read receipt tracking
- File attachment support
- Push notification ready

## 🚀 Roadmap

- [ ] Phone/OTP authentication
- [ ] Advanced reporting and analytics
- [ ] Bulk employee import/export
- [ ] Holiday calendar integration
- [ ] Mobile app with TWA (Trusted Web Activity)
- [ ] Advanced leave workflows
- [ ] Payroll integration hooks
- [ ] Performance review module

## 🐛 Troubleshooting

### Common Issues

1. **Firebase connection errors**: Verify environment variables and Firebase project settings
2. **Authentication loops**: Clear browser cache and check Firestore rules
3. **Permission denied**: Ensure user roles are properly set in profiles collection
4. **Build errors**: Check all dependencies are installed and TypeScript types are correct

### Getting Help

- Check Firebase Console logs for backend errors
- Use browser DevTools for client-side debugging
- Verify Firestore rules match your access patterns

## 📄 License

MIT License - Feel free to use this project as a foundation for your employee management system.