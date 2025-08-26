# Component Architecture & Design Guidelines

## Component Design Principles

### Single Responsibility Rule

Each component should have one clear purpose and responsibility. If a component is doing multiple things, extract sub-components.

```typescript
// ✅ Good - Single responsibility
const MessagesList: React.FC = () => {
  // Only handles rendering list of messages
}

const MessageItem: React.FC<{ message: Message }> = ({ message }) => {
  // Only handles rendering individual message
}

// ❌ Bad - Multiple responsibilities in one component
const MessagesWithSearch: React.FC = () => {
  // Handles search, filtering, rendering, pagination, etc.
}
```

### Component Size Limits

- **Maximum 200 lines** per component file
- **Maximum 150 lines** for the main component function
- **Maximum 8 props** per component interface
- **Extract sub-components** when JSX exceeds 50 lines

### Props Interface Standards

```typescript
// ✅ Well-structured props interface
interface MessageItemProps {
  message: Message // Required data
  isUser: boolean // Required state
  onEdit?: (id: string) => void // Optional handlers
  className?: string // Optional styling
  testId?: string // Optional testing
}

// ❌ Too many props - needs refactoring
interface OverloadedProps {
  prop1: string
  prop2: number
  prop3: boolean
  prop4: Function
  prop5: object
  prop6: array
  prop7: string
  prop8: number
  prop9: boolean // This exceeds our 8-prop limit
}
```

## Component Structure Template

```typescript
// 1. Imports (grouped logically)
import React, { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/router'

import { Button } from '@/components/Button'
import { useCustomHook } from '@/hooks/useCustomHook'
import { formatData } from '@/helpers/format'
import type { ComponentData } from '@/models/component'

// 2. Types and interfaces
interface ComponentProps {
  data: ComponentData
  onAction: (id: string) => void
  className?: string
}

// 3. Component implementation
export const ComponentName: React.FC<ComponentProps> = ({ data, onAction, className = '' }) => {
  // 4. State declarations (group related state)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 5. Custom hooks
  const { processData, isProcessing } = useCustomHook(data.id)

  // 6. Event handlers (max 15 lines each)
  const handleSubmit = useCallback(async () => {
    setLoading(true)
    try {
      await processData()
      onAction(data.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [data.id, processData, onAction])

  // 7. Effects (if needed)
  useEffect(() => {
    // Keep effects simple and focused
  }, [dependency])

  // 8. Early returns for loading/error states
  if (error) return <ErrorMessage message={error} />
  if (loading) return <LoadingSpinner />

  // 9. Render method (consider extraction if >50 lines)
  return (
    <div className={`component-wrapper ${className}`}>
      <ComponentHeader data={data} />
      <ComponentBody onAction={handleSubmit} />
      <ComponentFooter />
    </div>
  )
}

// 10. Default export (for consistency)
export default ComponentName
```

## Tailwind CSS Guidelines

### Class Organization

```typescript
// ✅ Organize classes logically
const Component = () => (
  <div
    className="
    flex items-center justify-between     // Layout
    w-full max-w-md mx-auto              // Sizing & positioning  
    p-4 px-6                             // Spacing
    bg-white border border-gray-200      // Background & borders
    rounded-lg shadow-sm                 // Visual effects
    hover:shadow-md transition-shadow    // Interactions
  "
  >
    Content
  </div>
)

// ✅ Extract complex classes to constants
const BUTTON_STYLES = {
  primary: 'bg-primary-600 hover:bg-primary-700 text-white',
  secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900',
  danger: 'bg-red-600 hover:bg-red-700 text-white'
} as const

const Button = ({ variant = 'primary' }) => (
  <button className={`px-4 py-2 rounded-md ${BUTTON_STYLES[variant]}`}>Click me</button>
)
```

### Responsive Design Patterns

```typescript
// ✅ Mobile-first responsive design
const ResponsiveComponent = () => (
  <div
    className="
    grid grid-cols-1           // Mobile: single column
    md:grid-cols-2            // Tablet: 2 columns  
    lg:grid-cols-3            // Desktop: 3 columns
    gap-4 md:gap-6            // Responsive spacing
    p-4 md:p-6 lg:p-8         // Responsive padding
  "
  >
    {items.map((item) => (
      <div
        key={item.id}
        className="
        w-full                  // Full width on mobile
        max-w-sm mx-auto       // Constrained on larger screens
        lg:max-w-none lg:mx-0  // Full width on large screens
      "
      >
        {item.content}
      </div>
    ))}
  </div>
)
```

## Custom Hooks Integration

### Data Fetching Hooks

```typescript
// hooks/useMessages.ts
export const useMessages = (conversationId: string) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useCallback(
    async (content: string) => {
      // Implementation
    },
    [conversationId]
  )

  const refreshMessages = useCallback(async () => {
    // Implementation
  }, [conversationId])

  return {
    messages,
    loading,
    error,
    sendMessage,
    refreshMessages
  }
}

// Component usage
const MessagesComponent = () => {
  const { messages, loading, sendMessage } = useMessages(conversationId)

  if (loading) return <LoadingSpinner />

  return (
    <div>
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
      <MessageForm onSubmit={sendMessage} />
    </div>
  )
}
```

### UI State Hooks

```typescript
// hooks/useToggle.ts
export const useToggle = (initialValue = false) => {
  const [value, setValue] = useState(initialValue)

  const toggle = useCallback(() => setValue((v) => !v), [])
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])

  return { value, toggle, setTrue, setFalse }
}

// Component usage
const CollapsibleSection = () => {
  const { value: isOpen, toggle } = useToggle()

  return (
    <div>
      <button onClick={toggle}>{isOpen ? 'Collapse' : 'Expand'}</button>
      {isOpen && <SectionContent />}
    </div>
  )
}
```

## Performance Optimization

### Memoization Strategies

```typescript
// ✅ Memo for expensive renders
export const ExpensiveList = React.memo<{ items: Item[] }>(({ items }) => {
  return (
    <div>
      {items.map((item) => (
        <ExpensiveItem key={item.id} item={item} />
      ))}
    </div>
  )
})

// ✅ useMemo for expensive calculations
const ProcessedData = ({ rawData }: { rawData: RawData[] }) => {
  const processedItems = useMemo(() => {
    return rawData
      .filter((item) => item.active)
      .map((item) => transformItem(item))
      .sort((a, b) => a.priority - b.priority)
  }, [rawData])

  return <DataList items={processedItems} />
}

// ✅ useCallback for handlers passed to children
const ParentComponent = () => {
  const [count, setCount] = useState(0)

  const handleIncrement = useCallback(() => {
    setCount((c) => c + 1)
  }, [])

  return (
    <div>
      <ChildComponent onIncrement={handleIncrement} />
      <span>Count: {count}</span>
    </div>
  )
}
```

## Error Handling Patterns

### Component Error Boundaries

```typescript
// components/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

export class ComponentErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Component error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <h3 className="text-red-800">Something went wrong</h3>
          <p className="text-red-600">Please try refreshing the page</p>
        </div>
      )
    }

    return this.props.children
  }
}
```

### Async Error Handling

```typescript
// Custom hook for async operations
const useAsyncOperation = <T>(operation: () => Promise<T>) => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await operation()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed')
    } finally {
      setLoading(false)
    }
  }, [operation])

  return { data, loading, error, execute }
}
```

## Component Testing Patterns

### Testing Structure

```typescript
// ComponentName.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ComponentName } from './ComponentName'

// Test data setup
const mockProps = {
  data: { id: '1', name: 'Test' },
  onAction: jest.fn()
}

describe('ComponentName', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders with required props', () => {
    render(<ComponentName {...mockProps} />)
    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  it('handles user interactions', async () => {
    render(<ComponentName {...mockProps} />)

    fireEvent.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(mockProps.onAction).toHaveBeenCalledWith('1')
    })
  })

  it('handles error states', () => {
    const errorProps = { ...mockProps, data: null }
    render(<ComponentName {...errorProps} />)

    expect(screen.getByText(/error/i)).toBeInTheDocument()
  })
})
```

## Quality Checklist

### Before Component Completion

```
[ ] Component has single, clear responsibility
[ ] File size under 200 lines
[ ] Props interface has ≤8 properties
[ ] All functions under 15 lines
[ ] Event handlers use useCallback
[ ] Expensive operations use useMemo
[ ] Error states handled gracefully
[ ] Loading states implemented
[ ] TypeScript types are strict (no 'any')
[ ] Tailwind classes organized logically
[ ] Component is tested
[ ] Accessibility considerations addressed
```

### Component Architecture Review

```
[ ] Can this be split into smaller components?
[ ] Is shared logic extracted to custom hooks?
[ ] Are there any repeated patterns?
[ ] Is the component reusable?
[ ] Does it follow existing patterns in the codebase?
```

## Latest Design System Patterns (2024)

### Glass-Morphism Card Design

Our current design system uses glass-morphism effects for process cards and feature highlights:

```typescript
// Standard glass-morphism card pattern
const ProcessCard = () => (
  <div className="group h-full">
    <div className="bg-white/60 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-6 hover:bg-white/80 hover:shadow-lg transition-all duration-300 h-full">
      <div className="flex flex-col h-full">
        {/* Centered icon container */}
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center">
            <Icon className="w-6 h-6 text-sage-600" />
          </div>
        </div>
        
        {/* Left-aligned content */}
        <h3 className="text-lg font-semibold text-text_color-primary mb-3 text-left">
          Card Title
        </h3>
        <p className="text-text_color-secondary text-sm leading-relaxed text-left">
          Card description content
        </p>
      </div>
    </div>
  </div>
)
```

### Layout Height Management

Current layout system avoids `max-h-screen` constraints to ensure proper height distribution:

```typescript
// Layout component pattern - NO max-h-screen
const Layout = ({ children }) => (
  <div className="font-basier-circle flex flex-col min-h-screen bg-bg_color-page">
    <Header />
    <div className="flex-grow bg-bg_color-page h-full">{children}</div>
    <Footer />
  </div>
)

// Page content pattern
const PageContent = () => (
  <div className="w-full h-full relative">
    {/* Content fills available height between header/footer */}
    <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
      {/* Page content */}
    </div>
  </div>
)
```

### Sage Green Color Palette

Current primary color scheme uses sage green tones:

```typescript
// Primary sage colors for UI elements
const SAGE_COLORS = {
  sage50: 'bg-sage-50',      // Light background tints
  sage100: 'bg-sage-100/80', // Icon backgrounds  
  sage200: 'border-sage-200/50', // Subtle borders
  sage400: 'bg-sage-400',    // Primary buttons
  sage500: 'text-sage-500',  // Accent text
  sage600: 'text-sage-600'   // Icon colors
}

// Usage in glass-morphism cards
<div className="bg-white/60 backdrop-blur-sm border border-sage-200/50">
  <div className="bg-sage-100/80 rounded-full">
    <Icon className="text-sage-600" />
  </div>
</div>
```

### Icon Alignment Patterns

**Centered Icons with Left-Aligned Content:**

```typescript
// Icon centering pattern for cards
<div className="flex flex-col h-full">
  {/* Center the icon container */}
  <div className="flex justify-center mb-4">
    <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center">
      <Icon className="w-6 h-6 text-sage-600" />
    </div>
  </div>
  
  {/* Left-align text content */}
  <h3 className="text-left">Title</h3>
  <p className="text-left">Description</p>
</div>
```

### Calming Background Gradients

Landing page uses calming sage-to-accent gradients:

```typescript
// Background gradient pattern
<div className="absolute inset-0 bg-gradient-to-br from-sage-50 via-bg_color-page to-accent-50">
  {/* Subtle texture overlay */}
  <div className="absolute inset-0 opacity-10" style={{
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40'...")` 
  }} />
  
  {/* Gentle floating elements */}
  <div className="absolute top-32 left-16 w-24 h-24 bg-sage-200 rounded-full opacity-20 animate-pulse" />
  <div className="absolute bottom-40 right-20 w-32 h-32 bg-accent-200 rounded-full opacity-15 animate-pulse" />
</div>
```

### Component Consistency Rules

1. **Glass-morphism cards**: Use `bg-white/60 backdrop-blur-sm` base
2. **Icon containers**: Always `w-12 h-12 bg-sage-100/80 rounded-full`
3. **Card heights**: Use `h-full` throughout for equal heights
4. **Icon alignment**: Center icons, left-align text content
5. **Hover states**: `hover:bg-white/80 hover:shadow-lg`
6. **Transitions**: `transition-all duration-300` for smooth animations

## Latest Architecture Updates (August 26, 2025)

### Enhanced Layout Component Architecture

The Layout component now supports flexible panel composition for advanced page structures:

```typescript
// Layout.tsx - Enhanced Props Interface
interface LayoutProps {
  children: ReactNode
  title?: string
  description?: string
  favicon?: string
  showStepIndicator?: boolean
  currentStepId?: string
  topPanel?: ReactNode        // NEW: Fixed header content
  bottomPanel?: ReactNode     // NEW: Fixed footer content  
  enableScrollableContent?: boolean // NEW: Scrollable main area
}

// Three-Section Layout Pattern
const Layout = ({ topPanel, bottomPanel, enableScrollableContent, children }) => (
  <div className="font-basier-circle flex flex-col h-screen bg-bg_color-page">
    <Header />
    
    {/* Fixed top panel */}
    {topPanel && <div className="flex-shrink-0 bg-bg_color-page">{topPanel}</div>}
    
    {/* Conditional three-section structure */}
    {topPanel || (enableScrollableContent && bottomPanel) ? (
      <div className="flex-grow bg-bg_color-page h-full flex flex-col">
        {/* Flexible main content */}
        <div className={`flex-1 ${enableScrollableContent ? 'overflow-y-auto scrollbar-hide' : ''}`}>
          {children}
        </div>
        {/* Fixed bottom panel */}
        {bottomPanel && <div className="flex-shrink-0">{bottomPanel}</div>}
      </div>
    ) : (
      <div className="flex-grow bg-bg_color-page h-full">{children}</div>
    )}
    
    {!bottomPanel && <Footer />}
  </div>
)
```

### Header Extraction Pattern

Consistent header extraction pattern across process pages:

```typescript
// Standardized header panel structure
const headerPanel = (
  <div className="text-center py-8 bg-bg_color-page">
    <h1 className="text-3xl md:text-4xl font-semibold">
      <span className="text-text_color-primary">Primary Text</span>{' '}
      <span className="text-sage-600">Accent Text</span>
    </h1>
    <p className="text-xl font-light text-text_color-secondary mt-4 max-w-2xl mx-auto">
      Supporting description text
    </p>
  </div>
)

// Usage in page components
<Layout
  showStepIndicator={true}
  currentStepId="step-id"
  topPanel={headerPanel}
  bottomPanel={controlPanel} // Optional
  enableScrollableContent={true} // If scrolling needed
>
  {/* Main page content */}
</Layout>
```

### Control Panel Pattern

For pages with interactive controls (like conversation page):

```typescript
// Control panel with glass-morphism design
const controlPanel = (
  <div className="flex justify-center py-6 bg-bg_color-page">
    <div className="bg-white/80 border border-sage-200/50 rounded-full shadow-lg backdrop-blur-sm">
      <div className="px-8 py-4 flex items-center gap-8">
        {/* Status indicators */}
        <div className="flex items-center gap-4">
          <StatusIcon />
          <StatusText />
        </div>
        
        {/* Separator */}
        <div className="h-8 w-px bg-sage-200" />
        
        {/* Action buttons */}
        <div className="flex items-center gap-4">
          <ActionButton />
        </div>
      </div>
    </div>
  </div>
)
```

### Page Structure Standards

**Process Pages (conversation, files, advice)**:
- Use `topPanel` for consistent header positioning
- Include `showStepIndicator={true}` with appropriate `currentStepId`
- Apply `enableScrollableContent={true}` if content may overflow
- Use `bottomPanel` for fixed controls (conversation page)

**Content Pages**:
- Standard layout without panels for simpler content
- Maintain consistent background and spacing patterns

### Invisible Scrollbars

For scrollable content areas, use the `scrollbar-hide` utility:

```css
/* In scrollbar.css */
.scrollbar-hide {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;     /* Firefox */
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;             /* Chrome, Safari, Opera */
}
```

Apply to scrollable containers:
```typescript
<div className="overflow-y-auto scrollbar-hide">
  {/* Scrollable content */}
</div>
```

---

**Remember**: Keep components focused, small, and composable. Extract early, test thoroughly, and optimize for maintainability.
