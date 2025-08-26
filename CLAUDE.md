# Donna Frontend - AI Development Guide

## Project Overview
Legal case management frontend built with Next.js, TypeScript, Redux, and Tailwind CSS. Features include chat interface, case search, document scanning, transcription, and case tracking with Clerk authentication.

## Mandatory Development Workflow

### Pre-Development Checklist
```
[ ] Task broken into <30min chunks
[ ] Dependencies identified  
[ ] Test strategy defined
[ ] Performance impact assessed
[ ] File size limits confirmed (<200 lines components, <100 lines utilities)
```

### Post-Development Checklist
```
[ ] yarn lint:fix executed and passed
[ ] yarn format executed
[ ] yarn type-check passed
[ ] Tests written and passing
[ ] File size limits respected
[ ] No code duplication introduced
[ ] Single responsibility principle maintained
```

## Core Development Commands

### Quality Assurance (Run After Every Change)
```bash
yarn lint:fix        # Fix ESLint issues automatically
yarn format          # Format code with Prettier
yarn type-check      # Verify TypeScript compilation
```

### Development
```bash
yarn dev             # Start development server (localhost:3000)
yarn build           # Production build
yarn start           # Start production server
```

### Testing & Validation
```bash
yarn lint            # Check linting without fixing
yarn lint:cache      # Lint only changed files
```

## Code Quality Standards

### File Size Limits
- **Components**: Maximum 200 lines
- **Utilities/Helpers**: Maximum 100 lines  
- **Hooks**: Maximum 80 lines
- **Functions**: Maximum 15 lines each

### Architecture Principles
- **DRY**: Extract reusable logic into custom hooks/utilities
- **KISS**: Prefer simple, readable solutions
- **Single Responsibility**: One purpose per component/function
- **Modularity**: Compose complex features from simple parts

### Task Management Philosophy
- **Small Chunks Only**: Break tasks >30 minutes into subtasks
- **Atomic Commits**: One logical change per commit
- **Progressive Enhancement**: Build incrementally, test frequently
- **Quality Gates**: Never skip lint/format/type-check

## Project Structure

```
donna-frontend/
├── CLAUDE.md                    # This file - global standards
├── src/
│   ├── CLAUDE.md               # Source code standards
│   ├── components/
│   │   ├── CLAUDE.md           # Component architecture
│   │   ├── CaseSearch/CLAUDE.md # Case search patterns
│   │   ├── Messages/CLAUDE.md   # Chat/messaging patterns
│   │   ├── Track/CLAUDE.md      # Case tracking patterns
│   │   └── Upload/CLAUDE.md     # File upload patterns
│   ├── api/CLAUDE.md           # API client standards
│   ├── redux/CLAUDE.md         # State management patterns
│   └── pages/CLAUDE.md         # Routing & page standards
```

## Git Conventions

### Commit Message Format
```
type(scope): description

feat(case-search): add advanced filtering options
fix(messages): resolve message rendering issue  
refactor(api): extract common error handling
docs(claude): update component architecture guide
```

### Branch Naming
```
feature/case-search-filters
bugfix/message-rendering
refactor/api-error-handling
docs/update-component-guide
```

## Tech Stack & Dependencies

### Core Framework
- **Next.js 14**: React framework with SSR/SSG
- **TypeScript 5.8**: Static typing
- **React 18**: UI library
- **Tailwind CSS**: Utility-first styling

### Key Libraries
- **@clerk/nextjs**: Authentication
- **@reduxjs/toolkit**: State management
- **@tanstack/react-query**: Server state
- **axios**: HTTP client
- **framer-motion**: Animations
- **react-markdown**: Markdown rendering

### Development Tools
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **lint-staged**: Pre-commit validation

## Performance Guidelines

### Bundle Size Management
- Monitor bundle size with each change
- Use dynamic imports for large components
- Implement code splitting at route level
- Optimize images and assets

### React Performance
- Use `React.memo` for expensive renders
- Implement proper dependency arrays
- Extract expensive calculations to `useMemo`
- Debounce user inputs appropriately

## Security Best Practices

### Authentication (Clerk)
- All routes protected by default (except public routes in middleware.ts)
- User data accessed through `useUser()` hook
- API requests include authentication headers

### Data Handling
- Validate inputs at API boundaries
- Sanitize user content before rendering
- Never log sensitive data
- Use environment variables for secrets

## Deployment & Build

### Environment Variables
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

### Build Process
```bash
yarn build:prod        # Full production build with cleanup
yarn build             # Standard build
```

## Quick Reference Links

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Clerk Authentication](https://clerk.com/docs)
- [Redux Toolkit](https://redux-toolkit.js.org/)

## Troubleshooting

### Common Issues
1. **Build failures**: Run `yarn type-check` to identify TypeScript errors
2. **Linting errors**: Run `yarn lint:fix` to auto-fix most issues
3. **Style inconsistencies**: Run `yarn format` to standardize formatting
4. **Authentication issues**: Check Clerk configuration and middleware setup

### Development Server Issues
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies  
rm -rf node_modules yarn.lock
yarn install
```

## Development History & Sessions

### August 26, 2025 - Layout Architecture & Color Consistency
**Session Goals**: Restructure layout architecture and standardize color scheme

#### ✅ Completed Tasks:
1. **Enhanced Layout Component Architecture**
   - Added `topPanel` and `bottomPanel` props to Layout component
   - Implemented three-section layout structure (fixed header, flexible content, fixed footer)
   - Added `enableScrollableContent` prop with invisible scrollbars (`scrollbar-hide`)

2. **Header Extraction & Consistency**
   - **Conversation page**: Extracted header to `topPanel`, maintained two-line format (title + subtitle)
   - **Files page**: Extracted header to `topPanel` with consistent spacing
   - **Advice page**: Extracted header to `topPanel` with consistent spacing
   - Ensured consistent `py-8` spacing across all page headers to prevent content jumping

3. **Control Panel Architecture**
   - Extracted conversation control panel to `bottomPanel` prop
   - Moved from fixed positioning to flex-based layout for better content flow
   - Maintained glass-morphism design (`bg-white/80 backdrop-blur-sm`)

4. **Complete Color Standardization - Sage Green Theme**
   - **Problem**: Mixed color systems - blue (`bg_color-page: #f8fafc`) vs sage (`bg-sage-50: #f7faf7`)
   - **Solution**: Standardized entire app to sage green theme
   - **Changes Made**:
     - Updated `tailwind.config.js`: `bg_color-page` from `#f8fafc` → `#f7faf7`
     - Fixed `index.tsx`: Changed blue dot (`bg-blue-400`) → sage dot (`bg-sage-400`)
   - **Result**: Unified sage green backgrounds throughout application

#### 🏗️ Architecture Improvements:
- **Layout.tsx**: Enhanced with conditional three-section rendering
- **Page Structure**: Consistent header extraction pattern across conversation, files, advice pages
- **Responsive Design**: Maintained mobile responsiveness with proper flex layouts
- **Visual Consistency**: Eliminated content jumping between page transitions

#### 🎨 Design System:
- **Primary Background**: Sage green (`#f7faf7`) across all pages
- **UI Components**: Sage green buttons, borders, icons maintained
- **Semantic Colors**: Preserved accent (orange), error (red), warning (amber) for UX
- **Glass Elements**: White/transparent cards with sage borders consistent

#### 📁 Files Modified:
- `src/components/Layout/Layout.tsx` - Added topPanel/bottomPanel support
- `src/pages/conversation.tsx` - Header extraction, control panel separation  
- `src/pages/files.tsx` - Header extraction
- `src/pages/advice.tsx` - Header extraction
- `src/pages/index.tsx` - Blue dot → sage dot fix
- `tailwind.config.js` - Color standardization

#### ✅ Quality Assurance:
- All ESLint rules passed (`yarn lint:fix`)
- Code formatted with Prettier (`yarn format`) 
- TypeScript compilation successful (`yarn type-check`)
- File size limits maintained (all components <200 lines)

#### 💡 Key Learnings:
- Layout component composition with optional panels provides flexible page structure
- Consistent spacing patterns prevent visual jarring during navigation
- Systematic color audits reveal hidden inconsistencies in design systems
- Three-section layout (header/content/footer) works well for multi-step processes

#### 🔄 Next Session Recommendations:
- Test responsive behavior across different screen sizes
- Consider extracting reusable header pattern into component
- Monitor bundle size impact of layout enhancements
- Evaluate performance with scrollable content areas

---

**Remember**: Always run quality checks (`yarn lint:fix && yarn format && yarn type-check`) after making changes. Keep tasks small, code modular, and maintain high standards.