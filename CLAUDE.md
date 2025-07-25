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

---

**Remember**: Always run quality checks (`yarn lint:fix && yarn format && yarn type-check`) after making changes. Keep tasks small, code modular, and maintain high standards.