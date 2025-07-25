# Source Code Standards - TypeScript & React Best Practices

## File Organization Principles

### Directory Structure Rules
```
src/
├── api/              # API client functions (max 100 lines each)
├── components/       # Reusable UI components (max 200 lines each)
├── constants/        # Application constants (max 50 lines each)
├── helpers/          # Utility functions (max 100 lines each)
├── hooks/            # Custom React hooks (max 80 lines each)
├── models/           # TypeScript interfaces/types (max 100 lines each)
├── pages/            # Next.js pages (max 150 lines each)
├── redux/            # State management (max 100 lines per slice)
└── styles/           # Global styles and configurations
```

### File Naming Conventions
- **Components**: PascalCase (`MessagesList.tsx`)
- **Hooks**: camelCase with "use" prefix (`useMessages.ts`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Constants**: camelCase with descriptive suffix (`chat.constants.ts`)
- **Types**: camelCase (`conversations.ts`)

## TypeScript Standards

### Interface vs Type Usage
```typescript
// Use interfaces for objects that might be extended
interface ApiResponse<T> {
  data: T
  status: number
  message?: string
}

// Use types for unions, primitives, and computed types
type Status = 'loading' | 'success' | 'error'
type MessageWithId = Message & { id: string }
```

### Strict Typing Requirements
```typescript
// ✅ Always define return types for functions
const formatMessage = (message: string): string => {
  return message.trim().toLowerCase()
}

// ✅ Use generic constraints appropriately
interface ApiClient<T extends Record<string, any>> {
  get<K extends keyof T>(endpoint: K): Promise<T[K]>
}

// ✅ Define strict prop interfaces
interface ButtonProps {
  children: React.ReactNode
  onClick: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}
```

### Import/Export Standards
```typescript
// ✅ Use named exports for better tree shaking
export const MessagesList: React.FC<MessagesListProps> = ({ messages }) => {
  // Component implementation
}

// ✅ Group imports logically
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'

import { Button } from '@/components/Button'
import { useMessages } from '@/hooks/useMessages'
import { formatDate } from '@/helpers/text'
import type { Message } from '@/models/messages'

// ✅ Use index files for clean imports
// components/index.ts
export { Button } from './Button/Button'
export { MessagesList } from './Messages/MessagesList'
```

## React Component Standards

### Component Structure Template
```typescript
// 1. Imports (grouped and ordered)
import React, { useState, useCallback } from 'react'
import type { ComponentProps } from '@/types'

// 2. Interface definitions
interface ComponentNameProps {
  // Props definition (max 8 props)
}

// 3. Component implementation (max 200 lines total)
export const ComponentName: React.FC<ComponentNameProps> = ({
  prop1,
  prop2
}) => {
  // 4. State declarations
  const [state, setState] = useState<StateType>()
  
  // 5. Custom hooks
  const { data, loading } = useCustomHook()
  
  // 6. Event handlers (max 15 lines each)
  const handleClick = useCallback(() => {
    // Implementation
  }, [dependencies])
  
  // 7. Early returns for loading/error states
  if (loading) return <LoadingSpinner />
  
  // 8. Main render (consider extracting if >50 lines)
  return (
    <div className="component-wrapper">
      {/* JSX implementation */}
    </div>
  )
}
```

### Custom Hooks Patterns
```typescript
// ✅ Extract complex logic into custom hooks
export const useMessages = (conversationId: string) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Implementation details
  
  return {
    messages,
    loading,
    error,
    sendMessage: useCallback(/* implementation */, []),
    refreshMessages: useCallback(/* implementation */, [])
  }
}
```

## Performance Optimization Patterns

### Memoization Guidelines
```typescript
// ✅ Memo for expensive components
export const ExpensiveComponent = React.memo<Props>(({ data }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison if needed
  return prevProps.data.id === nextProps.data.id
})

// ✅ useMemo for expensive calculations
const expensiveValue = useMemo(() => {
  return heavyCalculation(data)
}, [data])

// ✅ useCallback for event handlers passed to children
const handleSubmit = useCallback((formData: FormData) => {
  // Handle submission
}, [dependency])
```

### Bundle Size Considerations
```typescript
// ✅ Use dynamic imports for large components
const HeavyModal = dynamic(() => import('./HeavyModal'), {
  loading: () => <LoadingSpinner />
})

// ✅ Tree-shake utility libraries
import { debounce } from 'lodash-es'
// Instead of: import _ from 'lodash'
```

## Error Handling Patterns

### API Error Handling
```typescript
// api/client.ts - Centralized error handling
export const apiClient = {
  async get<T>(url: string): Promise<T> {
    try {
      const response = await axios.get(url)
      return response.data
    } catch (error) {
      throw new ApiError(error.response?.data?.message || 'Request failed')
    }
  }
}
```

### Component Error Boundaries
```typescript
// Use error boundaries for component error handling
export const FeatureErrorBoundary: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  return (
    <ErrorBoundary
      fallback={<ErrorFallback />}
      onError={(error, errorInfo) => {
        console.error('Component error:', error, errorInfo)
      }}
    >
      {children}
    </ErrorBoundary>
  )
}
```

## Code Quality Enforcement

### Function Complexity Rules
```typescript
// ✅ Keep functions under 15 lines
const processMessage = (message: string): ProcessedMessage => {
  const trimmed = message.trim()
  const validated = validateMessage(trimmed)
  return formatMessage(validated)
}

// ✅ Extract complex logic
const validateMessage = (message: string): string => {
  if (!message || message.length === 0) {
    throw new Error('Message cannot be empty')
  }
  if (message.length > 1000) {
    throw new Error('Message too long')
  }
  return message
}
```

### DRY Principle Application
```typescript
// ✅ Extract repeated logic into utilities
// helpers/api.ts
export const createApiHandler = <T>(
  handler: (data: T) => Promise<ApiResponse>
) => {
  return async (data: T) => {
    try {
      const result = await handler(data)
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// Usage in multiple components
const handleCaseSearch = createApiHandler(searchCases)
const handleCaseUpdate = createApiHandler(updateCase)
```

## Testing Integration

### Component Testing Standards
```typescript
// ComponentName.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { ComponentName } from './ComponentName'

describe('ComponentName', () => {
  it('should render correctly with required props', () => {
    render(<ComponentName prop1="value" />)
    expect(screen.getByText('Expected text')).toBeInTheDocument()
  })
  
  it('should handle user interactions', () => {
    const mockHandler = jest.fn()
    render(<ComponentName onAction={mockHandler} />)
    
    fireEvent.click(screen.getByRole('button'))
    expect(mockHandler).toHaveBeenCalledTimes(1)
  })
})
```

## Quality Checklist for Every File

### Before Committing
```
[ ] File size under limits (200 lines components, 100 lines utilities)
[ ] All functions under 15 lines
[ ] No duplicate code patterns
[ ] Proper TypeScript typing (no 'any' types)
[ ] Error handling implemented
[ ] Performance considerations addressed
[ ] Tests written for complex logic
[ ] ESLint rules followed
[ ] Prettier formatting applied
```

---

**Remember**: Keep it simple, modular, and well-typed. Extract logic early, test thoroughly, and always run quality checks.