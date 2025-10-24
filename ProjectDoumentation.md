# Incentiwise - Employee Rewards & Recognition Platform

<div align="center">
  <img src="/public/favicon.png" alt="Incentiwise Logo" width="120" height="120">
  <h1>🎯 Incentiwise</h1>
  <p><strong>A comprehensive rewards and recognition platform designed to boost employee engagement, motivation, and productivity.</strong></p>
  
  [![Next.js](https://img.shields.io/badge/Next.js-15.2.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19.0.0-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
  [![Sass](https://img.shields.io/badge/Sass-1.86.0-pink?style=for-the-badge&logo=sass)](https://sass-lang.com/)
</div>

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Key Components](#key-components)
- [API Integration](#api-integration)
- [State Management](#state-management)
- [Styling](#styling)
- [Development Guidelines](#development-guidelines)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Support](#support)

## 🎯 Overview

Incentiwise is a modern web application built with Next.js that empowers organizations to create a
positive workplace culture through employee recognition, rewards, and engagement features. The
platform provides tools for managers and employees to appreciate achievements, manage rewards, track
performance, and foster team collaboration.

### Core Functionality

- **Employee Recognition**: Send and receive appreciations with reactions
- **Rewards Management**: Badge system, reward catalog, and point management
- **Leaderboards**: Competitive rankings and performance tracking
- **Culture Building**: Team requests, budget management, and organizational values
- **Marketplace**: Internal reward marketplace for point redemption
- **Analytics & Reports**: Performance insights and engagement metrics

## ✨ Features

### 🏆 Recognition System

- Multi-reaction appreciation system (Love, Clap, Cheer, Wow)
- Real-time notifications
- Appreciation feed with comments and images
- Leaderboard rankings

### 🎖️ Rewards & Badges

- Customizable badge creation
- Reward catalog management
- Point-based reward system
- Transaction tracking

### 👥 Organization Management

- Department and team management
- Role-based access control
- Employee onboarding and imports
- Admin dashboard

### 📊 Analytics & Reporting

- Performance analytics
- Engagement metrics
- Custom reports
- Data export functionality

### 🛒 Marketplace

- Internal reward marketplace
- Point redemption system
- Order management
- Product catalog

## 🛠️ Tech Stack

### Frontend

- **Framework**: Next.js 15.2.4 (App Router)
- **Language**: TypeScript 5.0
- **UI Library**: React 19.0.0
- **Styling**: Sass/SCSS
- **UI Components**: Contentful F36 Design System
- **State Management**: Zustand
- **HTTP Client**: Axios

### Development Tools

- **Linting**: ESLint with Next.js config
- **Formatting**: Prettier
- **Package Manager**: npm
- **Build Tool**: Webpack (custom configuration)
- **Image Processing**: SVGR for SVG components

### Key Libraries

- **Rich Text Editor**: BlockNote
- **Date Picker**: React Multi Date Picker
- **Image Cropping**: React Image Crop
- **Icons**: Contentful F36 Icons
- **Utilities**: Classnames, js-cookie

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd incentiwise-web
    ```

2. **Install dependencies**

    ```bash
    npm install
    ```

3. **Environment Setup** Create a `.env.local` file in the root directory:

    ```env
    NEXT_PUBLIC_API_BASE_URL=your_api_base_url
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    ```

4. **Start development server**

    ```bash
    npm run dev
    ```

5. **Open your browser** Navigate to [http://localhost:3000](http://localhost:3000)

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
```

## 📁 Project Structure

```
incentiwise-web/
├── public/                 # Static assets
│   ├── assets/            # Icons, images, and media files
│   ├── images/            # Public images
│   └── svgs/              # SVG components
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # API routes
│   │   ├── culture/       # Culture management pages
│   │   ├── feed/          # Appreciation feed
│   │   ├── leaderboards/  # Leaderboard pages
│   │   ├── login/         # Authentication
│   │   ├── market-place/  # Marketplace functionality
│   │   ├── notifications/ # Notification system
│   │   ├── organisation/  # Organization management
│   │   ├── profile/       # User profile
│   │   ├── rewards/       # Rewards and badges
│   │   └── settings/      # Application settings
│   ├── components/        # Reusable UI components
│   │   ├── ui/           # Base UI components
│   │   └── ...           # Feature-specific components
│   ├── common/           # Shared utilities and constants
│   ├── hooks/            # Custom React hooks
│   ├── layouts/          # Layout components
│   ├── services/         # API service functions
│   ├── stores/           # Zustand state stores
│   ├── styles/           # Global styles and variables
│   └── widgets/          # Complex widget components
├── Dockerfile            # Docker configuration
├── next.config.ts        # Next.js configuration
└── package.json          # Dependencies and scripts
```

## 🧩 Key Components

### Core Components

#### BaseLayout

The main layout wrapper that provides navigation, sidebar, and common UI elements.

#### NavigationBar

Top navigation bar with user menu, notifications, and search functionality.

#### SideBar

Collapsible sidebar with main navigation menu and user information.

### Feature Components

#### AppreciationsWidget

Displays appreciation analytics and metrics on the dashboard.

#### LeaderBoard

Shows employee rankings and performance statistics.

#### RewardCard

Displays individual rewards with details and actions.

#### BadgeCard

Shows achievement badges with customization options.

#### NotificationAside

Real-time notification panel with different notification types.

### UI Components

#### Button

Consistent button component with multiple variants and states.

#### Card

Reusable card component for content containers.

#### SearchBar

Search functionality with filters and suggestions.

#### UserAvatar

User profile image with fallback and status indicators.

## 🔌 API Integration

The application uses Axios for API communication with a centralized configuration:

### API Structure

```typescript
// src/app/api/axios.ts
- Base URL configuration
- Request/response interceptors
- Error handling
- Authentication headers
```

### Service Layer

```typescript
// src/services/
- userServices.ts
- API functions organized by feature
- Type-safe API calls
```

### API Routes

- **Authentication**: `/api/auth/*`
- **User Management**: `/api/me/*`
- **Rewards**: `/api/rewards/*`
- **Notifications**: `/api/notifications/*`
- **Culture**: `/api/culture/*`
- **Organization**: `/api/people/*`

## 🗃️ State Management

The application uses **Zustand** for state management with multiple stores:

### Store Structure

```typescript
// src/stores/
├── badgeDetailStore.ts    # Badge management
├── catalogStore.ts        # Reward catalog
├── employeeStore.ts       # Employee data
└── ...                    # Other feature stores
```

### Store Pattern

```typescript
interface StoreState {
    data: DataType[];
    loading: boolean;
    error: string | null;
}

const useStore = create<StoreState>((set) => ({
    data: [],
    loading: false,
    error: null,

    fetchData: async () => {
        set({ loading: true });
        try {
            const data = await api.getData();
            set({ data, loading: false });
        } catch (error) {
            set({ error: error.message, loading: false });
        }
    },
}));
```

## 🎨 Styling

### CSS Architecture

- **Sass/SCSS**: Preprocessor for enhanced CSS
- **CSS Modules**: Scoped styling for components
- **Design System**: Contentful F36 components
- **Variables**: Centralized design tokens

### Styling Structure

```scss
// src/styles/
├── _base.scss           # Base styles and resets
├── core.scss            # Global styles
├── variables/           # Design tokens
│   ├── _colors.scss     # Color palette
│   ├── _typography.scss # Typography scale
│   ├── _spacing.scss    # Spacing system
│   └── _breakpoints.scss # Responsive breakpoints
```

### Component Styling

```scss
// Component.module.scss
.component {
    // Component-specific styles
    &__element {
        // BEM methodology
    }

    &--variant {
        // Modifier classes
    }
}
```

## 📝 Development Guidelines

### Code Style

#### TypeScript

- Use strict TypeScript configuration
- Define proper interfaces for all data structures
- Avoid `any` type - use proper typing

#### React Components

```typescript
// Functional components with TypeScript
interface ComponentProps {
  title: string;
  onAction?: () => void;
}

const Component: React.FC<ComponentProps> = ({ title, onAction }) => {
  return (
    <div className={styles.component}>
      <h2>{title}</h2>
    </div>
  );
};
```

#### File Naming

- Components: `PascalCase.tsx`
- Styles: `ComponentName.module.scss`
- Utilities: `camelCase.ts`
- Constants: `camelCase.ts`

### Git Workflow

1. Create feature branch from `main`
2. Make atomic commits with clear messages
3. Run linting and formatting before commit
4. Create pull request with description
5. Code review and merge

### Code Quality

- ESLint for code linting
- Prettier for code formatting
- Husky for pre-commit hooks
- Lint-staged for staged files

## 🚀 Deployment

### Docker Deployment

```bash
# Build Docker image
docker build -t incentiwise-web .

# Run container
docker run -p 3000:3000 incentiwise-web
```

### Environment Variables

```env
# Production
NEXT_PUBLIC_API_BASE_URL=https://api.incentiwise.com
NEXT_PUBLIC_APP_URL=https://app.incentiwise.com
```

### Build Process

```bash
npm run build  # Creates optimized production build
npm run start  # Starts production server
```

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create feature branch
3. Make changes following guidelines
4. Test thoroughly
5. Submit pull request

### Code Review Checklist

- [ ] Code follows style guidelines
- [ ] TypeScript types are properly defined
- [ ] Components are properly tested
- [ ] No console.log statements in production code
- [ ] Proper error handling implemented
- [ ] Responsive design considerations

## 📞 Support

### Team

- **Lead Developer**: Bharat Maliya (maliyabharat10@gmail.com)
- **Developer**: Pradeep Patel

### Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Contentful F36 Design System](https://f36.contentful.com)

### Issues

For bugs and feature requests, please create an issue in the repository with:

- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details

---

<div align="center">
  <p>Built with ❤️ by the Incentiwise Team</p>
  <p>Empowering organizations through recognition and rewards</p>
</div>
