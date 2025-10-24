# Development Guide

## 🚀 Quick Start for New Developers

Welcome to the Incentiwise development team! This guide will help you get up and running quickly.

### Prerequisites Check

Before starting, ensure you have:

- Node.js 18+ installed
- Git configured
- A code editor (VS Code recommended)
- Basic knowledge of React, TypeScript, and Next.js

### First Day Setup

1. **Clone and Setup**

    ```bash
    git clone <repository-url>
    cd incentiwise-web
    npm install
    ```

2. **Environment Configuration**

    ```bash
    cp .env.example .env.local
    # Edit .env.local with your local settings
    ```

3. **Start Development**

    ```bash
    npm run dev
    ```

4. **Verify Installation**
    - Open http://localhost:3000
    - You should see the Incentiwise dashboard
    - Check browser console for any errors

## 📚 Learning Path

### Week 1: Understanding the Codebase

#### Day 1-2: Project Structure

- Review the README.md thoroughly
- Explore the folder structure
- Understand the routing system (Next.js App Router)

#### Day 3-4: Core Components

- Study `src/layouts/BaseLayout/`
- Understand `src/components/NavigationBar/`
- Review `src/components/SideBar/`

#### Day 5-7: State Management

- Learn Zustand patterns in `src/stores/`
- Understand API integration in `src/services/`
- Review custom hooks in `src/hooks/`

### Week 2: Feature Development

#### Day 8-10: Component Development

- Practice creating components following project patterns
- Learn SCSS module styling
- Understand TypeScript interfaces

#### Day 11-14: API Integration

- Study API service patterns
- Learn error handling
- Practice with mock data

## 🛠️ Development Workflow

### Daily Workflow

1. **Start of Day**

    ```bash
    git pull origin main
    npm install  # If dependencies changed
    npm run dev
    ```

2. **Before Committing**

    ```bash
    npm run lint
    npm run format
    # Fix any issues before committing
    ```

3. **End of Day**
    ```bash
    git add .
    git commit -m "feat: descriptive commit message"
    git push origin your-branch
    ```

### Feature Development Process

1. **Create Feature Branch**

    ```bash
    git checkout -b feature/your-feature-name
    ```

2. **Development**
    - Follow TypeScript best practices
    - Use existing component patterns
    - Write clean, readable code

3. **Testing**
    - Test in multiple browsers
    - Check responsive design
    - Verify accessibility

4. **Code Review**
    - Create pull request
    - Request review from team
    - Address feedback

## 🎯 Key Concepts

### Component Architecture

#### Component Structure

```typescript
// src/components/YourComponent/YourComponent.tsx
import React from 'react';
import styles from './YourComponent.module.scss';

interface YourComponentProps {
  title: string;
  onAction?: () => void;
}

const YourComponent: React.FC<YourComponentProps> = ({ title, onAction }) => {
  return (
    <div className={styles.component}>
      <h2>{title}</h2>
      {onAction && (
        <button onClick={onAction} className={styles.button}>
          Action
        </button>
      )}
    </div>
  );
};

export default YourComponent;
```

#### Styling Pattern

```scss
// src/components/YourComponent/YourComponent.module.scss
.component {
    padding: 1rem;
    border-radius: 8px;
    background: var(--color-background);

    &__title {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 1rem;
    }

    &__button {
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 4px;
        background: var(--color-primary);
        color: white;
        cursor: pointer;

        &:hover {
            background: var(--color-primary-dark);
        }
    }
}
```

### State Management with Zustand

#### Store Pattern

```typescript
// src/stores/yourStore.ts
import { create } from 'zustand';

interface YourData {
    id: string;
    name: string;
    // ... other properties
}

interface YourStore {
    data: YourData[];
    loading: boolean;
    error: string | null;
    fetchData: () => Promise<void>;
    addItem: (item: YourData) => void;
}

export const useYourStore = create<YourStore>((set, get) => ({
    data: [],
    loading: false,
    error: null,

    fetchData: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/your-endpoint');
            const data = await response.json();
            set({ data, loading: false });
        } catch (error) {
            set({ error: error.message, loading: false });
        }
    },

    addItem: (item) => {
        const { data } = get();
        set({ data: [...data, item] });
    },
}));
```

### API Integration

#### Service Pattern

```typescript
// src/services/yourService.ts
import axios from '@api/axios';

export interface YourApiResponse {
    id: string;
    name: string;
    // ... other properties
}

export const yourService = {
    async getData(): Promise<YourApiResponse[]> {
        const response = await axios.get('/api/your-endpoint');
        return response.data;
    },

    async createItem(data: Partial<YourApiResponse>): Promise<YourApiResponse> {
        const response = await axios.post('/api/your-endpoint', data);
        return response.data;
    },

    async updateItem(id: string, data: Partial<YourApiResponse>): Promise<YourApiResponse> {
        const response = await axios.put(`/api/your-endpoint/${id}`, data);
        return response.data;
    },

    async deleteItem(id: string): Promise<void> {
        await axios.delete(`/api/your-endpoint/${id}`);
    },
};
```

## 🎨 Styling Guidelines

### CSS Variables

```scss
// Use design tokens from src/styles/variables/
.element {
    color: var(--color-primary);
    font-size: var(--font-size-medium);
    padding: var(--spacing-md);
    border-radius: var(--border-radius-sm);
}
```

### Responsive Design

```scss
.component {
    padding: 1rem;

    @media (min-width: 768px) {
        padding: 1.5rem;
    }

    @media (min-width: 1024px) {
        padding: 2rem;
    }
}
```

### Component Variants

```scss
.button {
    padding: 0.5rem 1rem;
    border-radius: 4px;

    &--primary {
        background: var(--color-primary);
        color: white;
    }

    &--secondary {
        background: var(--color-secondary);
        color: var(--color-text);
    }

    &--small {
        padding: 0.25rem 0.5rem;
        font-size: 0.875rem;
    }
}
```

## 🔧 Common Tasks

### Adding a New Page

1. **Create Page File**

    ```typescript
    // src/app/your-page/page.tsx
    'use client';

    import React from 'react';
    import styles from './page.module.scss';

    export default function YourPage() {
      return (
        <div className={styles.page}>
          <h1>Your Page Title</h1>
          {/* Your content */}
        </div>
      );
    }
    ```

2. **Add Styling**

    ```scss
    // src/app/your-page/page.module.scss
    .page {
        padding: 2rem;
        max-width: 1200px;
        margin: 0 auto;
    }
    ```

3. **Update Navigation** (if needed)
    - Add route to sidebar navigation
    - Update breadcrumbs if applicable

### Creating a New Component

1. **Create Component Directory**

    ```bash
    mkdir src/components/YourComponent
    ```

2. **Create Component Files**

    ```bash
    touch src/components/YourComponent/YourComponent.tsx
    touch src/components/YourComponent/YourComponent.module.scss
    ```

3. **Follow Component Pattern** (see above)

### Adding API Integration

1. **Create Service**

    ```typescript
    // src/services/yourFeatureService.ts
    import axios from '@api/axios';

    export const yourFeatureService = {
        // API methods
    };
    ```

2. **Create Store** (if needed)

    ```typescript
    // src/stores/yourFeatureStore.ts
    import { create } from 'zustand';

    export const useYourFeatureStore = create((set) => ({
        // Store implementation
    }));
    ```

3. **Use in Components**

    ```typescript
    const YourComponent = () => {
        const { data, loading, fetchData } = useYourFeatureStore();

        useEffect(() => {
            fetchData();
        }, []);

        // Component logic
    };
    ```

## 🐛 Debugging Tips

### Common Issues

1. **Build Errors**

    ```bash
    npm run lint  # Check for linting errors
    npm run build # Check for build errors
    ```

2. **Runtime Errors**
    - Check browser console
    - Use React DevTools
    - Check network tab for API errors

3. **Styling Issues**
    - Verify CSS module imports
    - Check CSS variable definitions
    - Use browser dev tools to inspect

### Debugging Tools

- **React DevTools**: Component inspection
- **Redux DevTools**: State management (if using)
- **Network Tab**: API request debugging
- **Console**: Error logging

## 📝 Code Quality

### Linting Rules

- No unused variables
- Proper TypeScript types
- Consistent import ordering
- No console.log in production

### Performance Considerations

- Use React.memo for expensive components
- Implement proper loading states
- Optimize images and assets
- Use proper key props in lists

### Accessibility

- Proper ARIA labels
- Keyboard navigation support
- Color contrast compliance
- Screen reader compatibility

## 🤝 Team Collaboration

### Code Review Process

1. Self-review before submitting
2. Request review from team members
3. Address feedback promptly
4. Merge only after approval

### Communication

- Use clear commit messages
- Document complex logic
- Ask questions when unsure
- Share knowledge with team

### Best Practices

- Write self-documenting code
- Keep components small and focused
- Use meaningful variable names
- Comment complex business logic

## 📚 Resources

### Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Zustand Documentation](https://github.com/pmndrs/zustand)

### Tools

- [VS Code Extensions](./VSCODE_EXTENSIONS.md)
- [Chrome DevTools](https://developers.google.com/web/tools/chrome-devtools)
- [React DevTools](https://chrome.google.com/webstore/detail/react-developer-tools)

### Learning Resources

- [React Patterns](https://reactpatterns.com)
- [TypeScript Best Practices](https://github.com/typescript-eslint/typescript-eslint)
- [CSS Modules](https://github.com/css-modules/css-modules)

---

**Remember**: Don't hesitate to ask questions! The team is here to help you succeed.
