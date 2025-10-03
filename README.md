# Internal Admin Frontend

A React-based admin dashboard for managing the Manna platform. This application provides administrative tools for managing churches, users, KYC applications, payouts, and system monitoring.

## Features

- **Authentication**: Secure admin login with JWT tokens
- **Dashboard**: Overview of platform metrics and recent activity
- **Church Management**: View and manage church accounts
- **User Management**: Monitor and manage user accounts
- **KYC Applications**: Review and process church KYC applications
- **Payouts**: Monitor church payout history
- **Referrals**: Track referral program activity
- **Analytics**: Platform-wide analytics and reporting
- **System Status**: Monitor system health and performance

## Technology Stack

- **React 19**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Redux Toolkit**: State management with RTK Query
- **Tailwind CSS**: Utility-first CSS framework
- **Heroicons**: Beautiful SVG icons
- **React Router**: Client-side routing

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend API running (default: http://localhost:8000)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory:
```
REACT_APP_API_BASE_URL=http://localhost:8000/api/v1
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── common/         # Common components (ProtectedRoute, etc.)
│   └── layout/         # Layout components (Header, Sidebar, etc.)
├── pages/              # Page components
│   ├── LoginPage.tsx   # Admin login
│   ├── DashboardPage.tsx # Main dashboard
│   ├── ChurchesPage.tsx # Church management
│   ├── UsersPage.tsx   # User management
│   ├── KYCPage.tsx     # KYC applications
│   ├── PayoutsPage.tsx # Payout management
│   ├── ReferralsPage.tsx # Referral tracking
│   ├── AnalyticsPage.tsx # Platform analytics
│   └── SystemPage.tsx  # System monitoring
├── store/              # Redux store configuration
│   ├── index.ts        # Store setup
│   ├── services/       # RTK Query API services
│   └── slices/         # Redux slices
└── utils/              # Utility functions
```

## API Integration

The application integrates with the Manna backend API through RTK Query. All API calls are defined in `src/store/services/api.ts` and include:

- Authentication endpoints
- Church management endpoints
- User management endpoints
- KYC processing endpoints
- Payout management endpoints
- Analytics endpoints
- System monitoring endpoints

## Authentication

The application uses JWT tokens for authentication. Admin users must:

1. Log in with valid credentials
2. Receive an access token
3. Use the token for subsequent API calls
4. Re-authenticate when the token expires

## Styling

The application uses Tailwind CSS for styling with a clean, modern design. The UI is responsive and follows accessibility best practices.

## Development

### Adding New Pages

1. Create a new page component in `src/pages/`
2. Add the route to `src/App.tsx`
3. Add navigation link to the sidebar if needed

### Adding New API Endpoints

1. Add the endpoint to `src/store/services/api.ts`
2. Export the generated hooks
3. Use the hooks in your components

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow the existing design patterns
- Ensure responsive design
- Maintain accessibility standards

## Deployment

The application can be deployed to any static hosting service:

1. Build the application: `npm run build`
2. Deploy the `build/` directory to your hosting service
3. Configure environment variables for production

## Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for new features
3. Test your changes thoroughly
4. Update documentation as needed

## License

This project is part of the Manna platform and follows the same licensing terms.
