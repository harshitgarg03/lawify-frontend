# Frontend Style Guide

## Overview

This document provides comprehensive guidelines for the frontend development of our application. It outlines the styling principles, component usage, and design patterns to ensure consistency across the application.

## Design Principles

- **Modern and Clean**: The application follows a modern, clean design aesthetic with ample whitespace.
- **Responsive**: All components should be mobile-responsive, with appropriate breakpoints for different screen sizes.
- **Consistent**: Maintain visual consistency by using the defined color palette, typography, and component styles.

## Technology Stack

- **Framework**: Next.js
- **Styling**: Tailwind CSS
- **Typography**: Basier Circle font family
- **State Management**: Redux
- **Icons**: React Icons library
- **Data Fetching**: React Query (TanStack Query)

## Project Structure

### Key Directories

- **/src/components**: All React components, organized in subdirectories by feature or function
  - Example: `/Button`, `/Layout`, `/Text`, etc.
- **/src/constants**: All application constants, organized by domain
  - Use this for any hard-coded values, configuration, or other constants
- **/src/redux**: State management using Redux Toolkit
  - `/slices`: Contains all Redux slices for different state domains
  - `store.ts`: Central Redux store configuration
- **/src/api**: API integration layer
  - All API calls must be made in this directory
  - Files are organized by domain (e.g., `user.ts`, `conversations.ts`)
- **/public/svg**: Custom SVG files
  - All custom SVG assets should be placed here, not inline in components

## API Integration

The application follows a standardized approach for API calls. All API requests are centralized in the `/src/api` directory, organized by domain.

### API Request Pattern

Each API module follows these conventions:

1. **Base URL Configuration**:
   ```typescript
   import { getAPIBaseURL } from '@constants/env.constants'
   const API_BASE_URL = getAPIBaseURL()
   ```

2. **Type Definitions**:
   - Define interfaces for request and response types at the top of the file
   ```typescript
   interface UserLoginRequest {
     name: string
     email: string
     unique_token: string
   }

   interface UserLoginResponse extends UserLoginRequest {
     id: number
   }
   ```

3. **Direct API Functions**:
   - Exported async functions that make the actual API call
   - Handle error cases gracefully with try/catch
   - Return typed responses
   ```typescript
   export const getConversations = async (
     sender_id: number,
     accessToken?: string
   ): Promise<Conversation[]> => {
     try {
       // API call implementation
       const response = await axios.get<Conversation[]>(`${API_BASE_URL}/path`, {
         headers
       })
       return response.data
     } catch (error) {
       console.error('Error message:', error)
       return [] // Return sensible defaults on error
     }
   }
   ```

4. **Authorization**:
   - Include standard pattern for auth headers when token is available
   ```typescript
   const headers: Record<string, string> = {
     accept: 'application/json'
   }

   if (accessToken) {
     headers['Authorization'] = `Bearer ${accessToken}`
   }
   ```

### React Query Integration

The application uses React Query (TanStack Query) for data fetching, caching, and state management. Each API module should provide custom hooks for React Query integration.

#### Custom Query Hooks

Follow this pattern for creating React Query hooks:

```typescript
export const useConversations = (sender_id: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id, accessToken], // Unique key for caching
    queryFn: () => getConversations(sender_id, accessToken), // Call the API function
    select: (data) => categorizeConversations(data), // Optional data transformation
    enabled: sender_id > 0 && !!accessToken // Conditionally enable the query
  })

  return query
}
```

#### Using React Query Hooks in Components

```tsx
import { useConversations } from '@api/conversations'

function ConversationsList() {
  const { data, isLoading, isError, error } = useConversations(userId, accessToken)

  if (isLoading) return <LoadingComponent />
  if (isError) return <ErrorComponent message={error.message} />

  return (
    <div>
      {data?.map(conversation => (
        <ConversationItem key={conversation.id} conversation={conversation} />
      ))}
    </div>
  )
}
```

#### Mutation Example

For data modifications:

```typescript
export const useCreateConversation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (newConversation) => createConversation(newConversation),
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    }
  })
}

// Usage in component:
const { mutate, isLoading } = useCreateConversation()

const handleSubmit = () => {
  mutate(newConversationData)
}
```

## Color Palette

The application uses a consistent color palette defined in the Tailwind configuration:

### Primary Colors
- Primary (purple shades): 
  - `primary-50`: #f6f7fe 
  - `primary-100`: #f2f3fd
  - `primary-200`: #e0e1fa
  - `primary-300`: #c9c8f4
  - `primary-400`: #aba4ea
  - `primary-500`: #9182de
  - `primary-600`: #775ad8
  - `primary-700`: #6434d5
  - `primary-800`: #5922b9
  - `primary-900`: #5a1aa8

- Gray (slate shades): Tailwind's slate color palette
  - `gray-50` or `slate-50`: very light gray
  - `gray-100` or `slate-100`: light gray
  - `gray-200` or `slate-200`: light-medium gray
  - `gray-300` or `slate-300`: medium gray
  - `gray-400` or `slate-400`: medium-dark gray
  - `gray-500` or `slate-500`: dark gray
  - `gray-600` or `slate-600`: darker gray
  - `gray-700` or `slate-700`: very dark gray
  - `gray-800` or `slate-800`: nearly black
  - `gray-900` or `slate-900`: black gray

### Functional Colors
- **Text Colors**:
  - Primary: `text-text_color-primary` or `text-slate-900`
  - Secondary: `text-text_color-secondary` or `text-slate-600`
  - Tertiary: `text-text_color-tertiary` or `text-slate-500`
  - Inverted: `text-text_color-inverted` or `text-white`

- **Background Colors**:
  - Page: `bg-bg_color-page` or `bg-slate-50`
  - Sidebar: `bg-bg_color-sidebar` or `bg-slate-200`
  - Hover: `bg-bg_color-hover` or `bg-slate-300`
  - Message Box: `bg-bg_color-messagebox` or `bg-[#e7e7e6]`
  - Button:
    - Primary: `bg-bg_color-button-primary` or `bg-slate-900`
    - Primary Hover: `bg-bg_color-button-primary-hover` or `bg-slate-800`
    - Secondary: `bg-bg_color-button-secondary` or `bg-white`
    - Secondary Hover: `bg-bg_color-button-secondary-hover` or `bg-slate-100`

- **Border Colors**:
  - Primary: `border-border_color-primary` or `border-slate-300`
  - Secondary: `border-border_color-secondary` or `border-slate-200`
  - Inverted: `border-border_color-inverted` or `border-white`
  - Message Box: `border-border_color-messagebox` or `border-slate-200`
  - Message Box Dark: `border-border_color-messagebox_dark` or `border-slate-50`

## Typography

The application uses the Basier Circle font family with various weights:
- Regular (400): `font-normal`
- Medium (500): `font-medium`
- SemiBold (600): `font-semibold`
- Bold (700): `font-bold`

The global font family is applied using: `font-basier-circle`

### Text Sizes
- Extra Small: `text-xs` (0.75rem)
- Small: `text-sm` (0.875rem)
- Base: `text-base` (1rem)
- Large: `text-lg` (1.125rem)
- Extra Large: `text-xl` (1.25rem)
- 2XL: `text-2xl` (1.5rem)
- 3XL: `text-3xl` (1.875rem)
- 4XL: `text-4xl` (2.25rem)

### Text Styles

For markdown content, we use a consistent styling defined in the MarkdownRenderer component:
- Paragraphs: `mb-4` (margin-bottom of 1rem)
- Lists: 
  - Unordered lists: `list-disc ml-12 mb-4` (disc style with left margin)
  - Ordered lists: `list-decimal ml-12 mb-4` (decimal style with left margin)
- Headings:
  - H1: `text-2xl mb-6` (1.5rem with bottom margin)
  - H2: `text-xl mt-7 mb-5` (with top and bottom margins)
  - H3: `text-lg mt-7 mb-5` (with top and bottom margins)
  - H4: `text-base mt-7 mb-5` (with top and bottom margins)
  - H5: `text-sm mt-7 mb-5` (with top and bottom margins)
  - H6: `text-xs mt-7 mb-5` (with top and bottom margins)
- Strong text: `font-medium`

## Components

### Buttons

We have several button types for different use cases:

#### Standard Button
Properties:
- Two variants: 
  - White (secondary): `bg-bg_color-button-secondary text-text_color-primary border-border_color-secondary`
  - Black (primary): `bg-bg_color-button-primary text-text_color-inverted border-border_color-inverted`
- Rounded corners: `rounded-full`
- Hover states: 
  - White: `hover:bg-bg_color-button-secondary-hover`
  - Black: `hover:bg-bg_color-button-primary-hover`
- Disabled state: `bg-gray-400 border-gray-400 cursor-not-allowed`
- Optional custom styling with `overrideStyle` prop

Usage:
```tsx
<Button 
  text="Click me" 
  onClick={() => {}} 
  bg="white" // or "black"
  disabled={false} 
  overrideStyle="mt-4" // optional
/>
```

#### Outline Button
Properties:
- Black outline with transparent background: `border border-black text-black`
- Rounded corners: `rounded-full`
- Hover effect: `hover:bg-bg_color-hover transition-colors duration-200`
- Fixed horizontal padding: `px-16 py-2`

Usage:
```tsx
<OutlineButton 
  text="Click me" 
  onClick={() => {}} 
  overrideStyle="mt-4" // optional
/>
```

#### Other Button Variants
- **IconButton**: For buttons with icons
- **MessageSubmitButton**: Specifically for message submission
- **FileUploadButton**: For file upload functionality
- **CreateCaseButton**: For creating new cases
- **NewChatButton**: For starting new conversations

### Layout Components

#### Layout
The main layout wrapper that includes:
- Meta information (title, description, favicon)
- Responsive sidebar (toggleable)
- Header
- Content area
- Footer

Main container classes: `font-basier-circle flex min-h-screen max-h-screen max-w-screen bg-bg_color-page`

Usage:
```tsx
<Layout title="Page Title" description="Page description">
  {children}
</Layout>
```

#### Sidebar
Navigation sidebar that can be toggled open/closed.
Classes: `w-full md:w-1/5`

#### Header
Top navigation bar with application controls.

#### Footer
Simple footer component.

### Text Components

#### MarkdownRenderer
For rendering markdown content with consistent styling.
Container class: `prose prose-sm`

Usage:
```tsx
<MarkdownRenderer markdownContent={markdownString} />
```

#### TypeWriterEffect
For animated text that appears character by character.

## State Management

The application uses Redux Toolkit for state management. The Redux setup is organized as follows:

### Store Configuration
- The central Redux store is configured in `/src/redux/store.ts`
- Uses `configureStore` from Redux Toolkit

### Slices
All state is organized into domain-specific slices in the `/src/redux/slices` directory:

- **configSlice**: Application configuration state
  - Example: `isSidebarOpen` - Controls sidebar visibility

- **userSlice**: User-related state
  - Manages user information and authentication state

- **scanSlice**: Scanning functionality state
  - Manages scanning-related state

### Usage
For accessing and updating state:

```tsx
// Accessing state
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

const { isSidebarOpen } = useSelector((state: RootState) => state.config)

// Updating state
import { useDispatch } from 'react-redux'
import { toggleSidebar } from '@redux/slices/configSlice'

const dispatch = useDispatch()
dispatch(toggleSidebar())
```

## Page Structure

Pages should follow this general structure:
1. Use the `Layout` component as the outermost wrapper
2. Content should be placed within the main content area: `flex-grow flex flex-col bg-bg_color-page`
3. Use appropriate spacing between elements (margin and padding)
4. Maintain responsive design with appropriate breakpoints

## Responsive Design

The application uses Tailwind's responsive modifiers to handle different screen sizes:
- Mobile-first approach
- Common breakpoints:
  - `md:` 768px and above
  - `lg:` 1024px and above
  - `xl:` 1280px and above
  - `2xl:` 1536px and above

Example:
```tsx
<div className="w-full md:w-1/5">...</div>
```

## Spacing

The application uses Tailwind's spacing scale:
- `p-{size}`: padding all around
- `px-{size}`: padding on x-axis (left and right)
- `py-{size}`: padding on y-axis (top and bottom)
- `pt-{size}`, `pr-{size}`, `pb-{size}`, `pl-{size}`: padding top, right, bottom, left
- `m-{size}`: margin all around
- `mx-{size}`: margin on x-axis (left and right)
- `my-{size}`: margin on y-axis (top and bottom)
- `mt-{size}`, `mr-{size}`, `mb-{size}`, `ml-{size}`: margin top, right, bottom, left

Common sizes:
- `0`: 0px
- `1`: 0.25rem (4px)
- `2`: 0.5rem (8px)
- `4`: 1rem (16px)
- `6`: 1.5rem (24px)
- `8`: 2rem (32px)
- `12`: 3rem (48px)
- `16`: 4rem (64px)

## Best Practices

1. **Consistent Component Usage**: Use the defined components rather than creating one-off implementations.
2. **Color Usage**: Stick to the defined color palette in the Tailwind config.
3. **Typography**: Maintain consistent text sizing and font weights.
4. **Spacing**: Use consistent spacing between elements.
5. **Responsive Design**: Always consider how components will look on different screen sizes.
6. **Accessibility**: Ensure components are accessible (appropriate contrast, keyboard navigation, etc.).
7. **File Organization**:
   - Place constants in `/src/constants` directory
   - Organize components in appropriate subdirectories within `/src/components`
   - Store custom SVGs in `/public/svg` rather than inline in components
   - All API calls must be made in the `/src/api` directory following the standard patterns

## Common Patterns

1. **Card Pattern**: For containing related information
2. **Form Patterns**: Consistent styling for input fields, labels, and form buttons
3. **Navigation**: Sidebar for main navigation, header for secondary actions
4. **Loading States**: Use the Loader component for consistent loading indicators

## Animation

Keep animations subtle and purposeful:
- Use transitions for hover states: `transition-colors duration-200`
- The TypeWriterEffect component provides animated text appearance

## Icons

SVGs and icons are used from the React Icons library. This library provides a wide variety of icons from different popular icon packs including:
- Font Awesome
- Material Design icons
- Heroicons
- Feather
- And more

When using icons:
- Maintain consistent sizing with text: match icon size to text size
- Use colors that match your color palette
- Consider accessibility (provide proper aria-labels for icon-only buttons)

Example usage:
```tsx
import { FaUser } from 'react-icons/fa';
import { MdSettings } from 'react-icons/md';

// In component:
<FaUser className="text-xl text-primary-600" />
<MdSettings className="text-lg text-gray-700" />
```

### Custom SVGs

For custom SVG assets:
- Place all custom SVG files in the `/public/svg` directory
- Import and use them in components as needed

Example usage:
```tsx
// For SVG as an image
<img src="/svg/custom-icon.svg" alt="Description" />

// For SVG as a background
<div className="bg-[url('/svg/pattern.svg')] bg-repeat" />
```

## Custom CSS Classes

- `.border-test`: Utility class for debugging with a red dotted border (5px dotted red)

## Updates and Maintenance

This style guide should be regularly updated as new components and patterns are developed. All team members should be familiar with these guidelines to maintain consistency across the application. 

## New Test