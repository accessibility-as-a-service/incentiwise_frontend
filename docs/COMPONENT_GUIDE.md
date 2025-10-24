# Component Guide

## Overview

This guide provides detailed information about the component architecture, patterns, and best
practices used in the Incentiwise application.

## Component Architecture

### Directory Structure

```
src/components/
├── ui/                    # Base UI components
│   ├── Button/
│   ├── Card/
│   ├── Badge/
│   └── ...
├── NavigationBar/         # Top navigation
├── SideBar/              # Sidebar navigation
├── LeaderBoard/          # Leaderboard component
├── RewardCard/           # Reward display
├── BadgeCard/            # Badge display
├── NotificationAside/    # Notification panel
├── UserAvatar/           # User profile image
├── SearchBar/            # Search functionality
└── ...                   # Other feature components
```

### Component Categories

#### 1. Layout Components

Components that define the overall structure and layout of the application.

#### 2. UI Components

Reusable, atomic components that form the building blocks of the interface.

#### 3. Feature Components

Components specific to business features and functionality.

#### 4. Widget Components

Complex components that combine multiple features and data sources.

## Core Components

### BaseLayout

The main layout wrapper that provides the overall structure.

**Location**: `src/layouts/BaseLayout/`

**Responsibilities**:

- Provides navigation structure
- Handles sidebar state
- Manages responsive layout
- Includes common UI elements

**Usage**:

```typescript
// src/app/layout.tsx
import BaseLayout from '@layouts/BaseLayout';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <BaseLayout>{children}</BaseLayout>
      </body>
    </html>
  );
}
```

### NavigationBar

Top navigation bar with user menu, notifications, and search.

**Location**: `src/components/NavigationBar/`

**Features**:

- User profile menu
- Notification bell with counter
- Search functionality
- Responsive design

**Props**:

```typescript
interface NavigationBarProps {
    user?: User;
    notifications?: Notification[];
    onSearch?: (query: string) => void;
    onLogout?: () => void;
}
```

**Usage**:

```typescript
import NavigationBar from '@components/NavigationBar/NavigationBar';

const Layout = () => {
  return (
    <div className={styles.layout}>
      <NavigationBar
        user={currentUser}
        notifications={notifications}
        onSearch={handleSearch}
        onLogout={handleLogout}
      />
      {/* Main content */}
    </div>
  );
};
```

### SideBar

Collapsible sidebar with main navigation menu.

**Location**: `src/components/SideBar/`

**Features**:

- Collapsible navigation
- Active route highlighting
- User information display
- Responsive behavior

**Navigation Items**:

- Dashboard
- Feed
- Leaderboards
- Rewards
- Culture
- Organization
- Settings

**Usage**:

```typescript
import SideBar from '@components/SideBar/SideBar';

const Layout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={styles.layout}>
      <SideBar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        currentPath={pathname}
      />
      {/* Main content */}
    </div>
  );
};
```

## UI Components

### Button

Consistent button component with multiple variants.

**Location**: `src/components/ui/Button/`

**Variants**:

- `primary`: Main action button
- `secondary`: Secondary action
- `outline`: Outlined style
- `ghost`: Minimal styling
- `danger`: Destructive action

**Sizes**:

- `small`: Compact size
- `medium`: Default size
- `large`: Prominent size

**Usage**:

```typescript
import { Button } from '@ui/Button/Button';

const MyComponent = () => {
  return (
    <div>
      <Button variant="primary" size="medium" onClick={handleClick}>
        Save Changes
      </Button>
      <Button variant="secondary" size="small" onClick={handleCancel}>
        Cancel
      </Button>
    </div>
  );
};
```

**Props**:

```typescript
interface ButtonProps {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    loading?: boolean;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    onClick?: () => void;
    children: React.ReactNode;
}
```

### Card

Reusable card component for content containers.

**Location**: `src/components/ui/Card/`

**Variants**:

- `default`: Standard card
- `elevated`: With shadow
- `outlined`: With border
- `interactive`: Hover effects

**Usage**:

```typescript
import { Card } from '@ui/Card/Card';

const MyComponent = () => {
  return (
    <Card variant="elevated" className={styles.customCard}>
      <Card.Header>
        <h3>Card Title</h3>
      </Card.Header>
      <Card.Body>
        <p>Card content goes here</p>
      </Card.Body>
      <Card.Footer>
        <Button variant="primary">Action</Button>
      </Card.Footer>
    </Card>
  );
};
```

### Badge

Badge component for status indicators and labels.

**Location**: `src/components/ui/Badge/`

**Variants**:

- `primary`: Default badge
- `success`: Success state
- `warning`: Warning state
- `error`: Error state
- `info`: Information state

**Usage**:

```typescript
import { Badge } from '@ui/Badge/Badge';

const MyComponent = () => {
  return (
    <div>
      <Badge variant="success">Active</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="error">Failed</Badge>
    </div>
  );
};
```

## Feature Components

### AppreciationsWidget

Dashboard widget displaying appreciation analytics.

**Location**: `src/widgets/AppreciationsWidget/`

**Features**:

- Appreciation statistics
- Recent appreciations
- Quick send appreciation
- Analytics charts

**Data Sources**:

- Appreciation store
- User store
- Analytics API

**Usage**:

```typescript
import AppreciationsWidget from '@widgets/AppreciationsWidget/AppreciationsWidget';

const Dashboard = () => {
  return (
    <div className={styles.dashboard}>
      <AppreciationsWidget />
      {/* Other widgets */}
    </div>
  );
};
```

### LeaderBoard

Component for displaying employee rankings.

**Location**: `src/components/LeaderBoard/`

**Features**:

- Top performers list
- Period selection (weekly/monthly/yearly)
- Department filtering
- User details on hover

**Props**:

```typescript
interface LeaderBoardProps {
    period?: 'weekly' | 'monthly' | 'yearly';
    department?: string;
    limit?: number;
    showTopThree?: boolean;
}
```

**Usage**:

```typescript
import LeaderBoard from '@components/LeaderBoard/LeaderBoard';

const LeaderboardPage = () => {
  return (
    <div className={styles.page}>
      <h1>Leaderboard</h1>
      <LeaderBoard
        period="monthly"
        department="Engineering"
        limit={10}
        showTopThree={true}
      />
    </div>
  );
};
```

### RewardCard

Component for displaying individual rewards.

**Location**: `src/components/RewardCard/`

**Features**:

- Reward image and details
- Point cost display
- Purchase action
- Availability status

**Props**:

```typescript
interface RewardCardProps {
    reward: Reward;
    onPurchase?: (rewardId: string) => void;
    userPoints?: number;
    showPurchaseButton?: boolean;
}
```

**Usage**:

```typescript
import RewardCard from '@components/RewardCard/RewardCard';

const RewardsList = () => {
  const { rewards } = useRewardsStore();
  const { points } = useUserStore();

  return (
    <div className={styles.rewardsGrid}>
      {rewards.map(reward => (
        <RewardCard
          key={reward.id}
          reward={reward}
          userPoints={points}
          onPurchase={handlePurchase}
          showPurchaseButton={true}
        />
      ))}
    </div>
  );
};
```

### BadgeCard

Component for displaying achievement badges.

**Location**: `src/components/BadgeCard/`

**Features**:

- Badge image and details
- Award date display
- Category information
- Award message

**Props**:

```typescript
interface BadgeCardProps {
    badge: Badge;
    awardedAt?: string;
    awardedBy?: User;
    message?: string;
    showDetails?: boolean;
}
```

**Usage**:

```typescript
import BadgeCard from '@components/BadgeCard/BadgeCard';

const BadgesList = () => {
  const { badges } = useBadgesStore();

  return (
    <div className={styles.badgesGrid}>
      {badges.map(badge => (
        <BadgeCard
          key={badge.id}
          badge={badge}
          showDetails={true}
        />
      ))}
    </div>
  );
};
```

### NotificationAside

Real-time notification panel.

**Location**: `src/components/NotificationAside/`

**Features**:

- Real-time notifications
- Notification types (appreciation, badge, reward)
- Mark as read functionality
- Notification history

**Props**:

```typescript
interface NotificationAsideProps {
    isOpen: boolean;
    onClose: () => void;
    notifications: Notification[];
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
}
```

**Usage**:

```typescript
import NotificationAside from '@components/NotificationAside/NotificationAside';

const Layout = () => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();

  return (
    <>
      <NavigationBar onNotificationClick={() => setIsNotificationOpen(true)} />
      <NotificationAside
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
      />
    </>
  );
};
```

## Form Components

### SearchBar

Search functionality with filters and suggestions.

**Location**: `src/components/SearchBar/`

**Features**:

- Real-time search
- Search suggestions
- Filter options
- Search history

**Props**:

```typescript
interface SearchBarProps {
    placeholder?: string;
    onSearch: (query: string) => void;
    suggestions?: string[];
    filters?: FilterOption[];
    showHistory?: boolean;
}
```

**Usage**:

```typescript
import SearchBar from '@components/SearchBar/SearchBar';

const PeoplePage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className={styles.page}>
      <SearchBar
        placeholder="Search employees..."
        onSearch={setSearchQuery}
        suggestions={['John Doe', 'Jane Smith']}
        filters={[
          { label: 'Department', options: ['Engineering', 'Marketing'] },
          { label: 'Role', options: ['Employee', 'Manager'] }
        ]}
      />
      {/* Search results */}
    </div>
  );
};
```

### SearchWithSelect

Combined search and select component.

**Location**: `src/components/SearchWithSelect/`

**Features**:

- Search within options
- Multi-select support
- Custom option rendering
- Loading states

**Usage**:

```typescript
import SearchWithSelect from '@components/SearchWithSelect/SearchWithSelect';

const MyForm = () => {
  const [selectedUsers, setSelectedUsers] = useState([]);

  return (
    <SearchWithSelect
      options={users}
      value={selectedUsers}
      onChange={setSelectedUsers}
      placeholder="Select users..."
      getOptionLabel={(user) => user.name}
      getOptionValue={(user) => user.id}
      isMulti={true}
    />
  );
};
```

## Modal and Popup Components

### CreatePopups

Collection of creation modals for different entities.

**Location**: `src/components/CreatePopups/`

**Components**:

- `CreateBadgePopup`: Badge creation modal
- `CreateRewardsPopup`: Reward creation modal

**Usage**:

```typescript
import { CreateBadgePopup } from '@components/CreatePopups/CreateBadgePopup/CreateBadgePopup';

const BadgesPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setIsCreateModalOpen(true)}>
        Create Badge
      </Button>
      <CreateBadgePopup
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleBadgeCreated}
      />
    </div>
  );
};
```

### NotificationPopup

Toast notifications for user feedback.

**Location**: `src/components/NotificationPopup/`

**Features**:

- Multiple notification types
- Auto-dismiss
- Manual dismiss
- Stacked notifications

**Usage**:

```typescript
import { showNotification } from '@components/NotificationPopup/NotificationPopup';

const MyComponent = () => {
  const handleSuccess = () => {
    showNotification({
      type: 'success',
      title: 'Success!',
      message: 'Operation completed successfully'
    });
  };

  return (
    <Button onClick={handleSuccess}>
      Perform Action
    </Button>
  );
};
```

## Utility Components

### UserAvatar

User profile image with fallback.

**Location**: `src/components/UserAvatar/`

**Features**:

- Profile image display
- Fallback initials
- Online status indicator
- Size variants

**Props**:

```typescript
interface UserAvatarProps {
    user: User;
    size?: 'small' | 'medium' | 'large';
    showStatus?: boolean;
    onClick?: () => void;
}
```

**Usage**:

```typescript
import UserAvatar from '@components/UserAvatar/UserAvatar';

const UserCard = ({ user }) => {
  return (
    <div className={styles.userCard}>
      <UserAvatar
        user={user}
        size="large"
        showStatus={true}
        onClick={() => navigateToProfile(user.id)}
      />
      <h3>{user.name}</h3>
    </div>
  );
};
```

### UserName

User name display with role information.

**Location**: `src/components/UserName/`

**Features**:

- Name display
- Role information
- Department display
- Click to view profile

**Usage**:

```typescript
import UserName from '@components/UserName/UserName';

const AppreciationCard = ({ appreciation }) => {
  return (
    <div className={styles.card}>
      <UserName user={appreciation.sender} />
      <p>{appreciation.message}</p>
    </div>
  );
};
```

### UserReaction

Reaction component for appreciations.

**Location**: `src/components/UserReaction/`

**Features**:

- Reaction types (love, clap, cheer, wow)
- Reaction count
- User interaction
- Animation effects

**Usage**:

```typescript
import UserReaction from '@components/UserReaction/UserReaction';

const AppreciationCard = ({ appreciation }) => {
  return (
    <div className={styles.card}>
      <p>{appreciation.message}</p>
      <div className={styles.reactions}>
        {reactions.map(reaction => (
          <UserReaction
            key={reaction.type}
            type={reaction.type}
            count={reaction.count}
            isActive={reaction.isActive}
            onClick={() => handleReaction(reaction.type)}
          />
        ))}
      </div>
    </div>
  );
};
```

## Component Patterns

### Composition Pattern

Use composition to build complex components from simpler ones.

```typescript
const ComplexComponent = () => {
  return (
    <Card>
      <Card.Header>
        <h2>Title</h2>
        <Badge variant="success">Active</Badge>
      </Card.Header>
      <Card.Body>
        <UserAvatar user={user} />
        <UserName user={user} />
      </Card.Body>
      <Card.Footer>
        <Button variant="primary">Action</Button>
      </Card.Footer>
    </Card>
  );
};
```

### Render Props Pattern

Use render props for flexible component composition.

```typescript
interface DataFetcherProps {
  url: string;
  children: (data: any, loading: boolean, error: any) => React.ReactNode;
}

const DataFetcher: React.FC<DataFetcherProps> = ({ url, children }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [url]);

  return <>{children(data, loading, error)}</>;
};
```

### Higher-Order Component Pattern

Use HOCs for cross-cutting concerns.

```typescript
const withLoading = (WrappedComponent: React.ComponentType) => {
  return (props: any) => {
    const { loading, ...restProps } = props;

    if (loading) {
      return <Loader />;
    }

    return <WrappedComponent {...restProps} />;
  };
};

const UserListWithLoading = withLoading(UserList);
```

## Styling Guidelines

### CSS Modules

Use CSS modules for component-specific styling.

```scss
// Component.module.scss
.component {
    padding: 1rem;
    border-radius: 8px;
    background: var(--color-background);

    &__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1rem;
    }

    &__title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-text-primary);
    }

    &__content {
        color: var(--color-text-secondary);
    }

    &--variant {
        border: 1px solid var(--color-border);
    }
}
```

### CSS Variables

Use design tokens for consistent styling.

```scss
// Use variables from src/styles/variables/
.element {
    color: var(--color-primary);
    font-size: var(--font-size-medium);
    padding: var(--spacing-md);
    border-radius: var(--border-radius-sm);
    box-shadow: var(--shadow-sm);
}
```

### Responsive Design

Implement responsive behavior using media queries.

```scss
.component {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;

    @media (min-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
    }

    @media (min-width: 1024px) {
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
    }
}
```

## Performance Optimization

### React.memo

Use React.memo for expensive components.

```typescript
const ExpensiveComponent = React.memo(({ data, onAction }) => {
  return (
    <div className={styles.component}>
      {/* Expensive rendering logic */}
    </div>
  );
});
```

### useMemo and useCallback

Optimize expensive calculations and prevent unnecessary re-renders.

```typescript
const MyComponent = ({ items, onItemClick }) => {
  const sortedItems = useMemo(() => {
    return items.sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  const handleClick = useCallback((id) => {
    onItemClick(id);
  }, [onItemClick]);

  return (
    <div>
      {sortedItems.map(item => (
        <Item key={item.id} item={item} onClick={handleClick} />
      ))}
    </div>
  );
};
```

### Lazy Loading

Use lazy loading for large components.

```typescript
const LazyComponent = lazy(() => import('./LazyComponent'));

const MyPage = () => {
  return (
    <Suspense fallback={<Loader />}>
      <LazyComponent />
    </Suspense>
  );
};
```

## Testing Components

### Unit Testing

Test individual components in isolation.

```typescript
// Component.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './Button';

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Integration Testing

Test component interactions.

```typescript
// Integration test
describe('UserCard Integration', () => {
  it('displays user information correctly', () => {
    const user = {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      avatar: 'https://example.com/avatar.jpg'
    };

    render(<UserCard user={user} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });
});
```

## Accessibility

### ARIA Labels

Provide proper ARIA labels for screen readers.

```typescript
const SearchBar = ({ onSearch }) => {
  return (
    <div role="search">
      <input
        type="text"
        aria-label="Search employees"
        placeholder="Search employees..."
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
};
```

### Keyboard Navigation

Ensure components are keyboard accessible.

```typescript
const Modal = ({ isOpen, onClose, children }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
};
```

### Color Contrast

Ensure sufficient color contrast for text readability.

```scss
.text {
    color: var(--color-text-primary); // High contrast
    background: var(--color-background);

    &--secondary {
        color: var(--color-text-secondary); // Medium contrast
    }
}
```

---

This component guide provides a comprehensive overview of the component architecture and patterns
used in the Incentiwise application. For specific implementation details, refer to the individual
component files in the `src/components/` directory.
