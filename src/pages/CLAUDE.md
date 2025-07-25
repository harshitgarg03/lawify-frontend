# Pages & Routing Standards

## Overview
Next.js page components and routing patterns with focus on performance, SEO, authentication, and user experience. Each page should be focused (max 150 lines), handle loading/error states, and follow established layout patterns.

## Page Structure Template

### Standard Page Component
```typescript
// pages/feature/index.tsx - Feature listing page
import React from 'react'
import { GetServerSideProps, NextPage } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'

import { Layout } from '@/components/Layout'
import { FeatureList } from '@/components/Feature'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useFeatureData } from '@/hooks/useFeatureData'
import type { FeaturePageProps } from '@/types/pages'

// Page component (max 150 lines)
const FeaturePage: NextPage<FeaturePageProps> = ({ initialData }) => {
  const router = useRouter()
  const { data, loading, error } = useFeatureData(initialData)
  
  // Handle loading state
  if (loading) {
    return (
      <Layout>
        <FeaturePageSkeleton />
      </Layout>
    )
  }
  
  // Handle error state
  if (error) {
    return (
      <Layout>
        <ErrorState 
          message="Failed to load features" 
          onRetry={() => router.reload()}
        />
      </Layout>
    )
  }
  
  return (
    <>
      <Head>
        <title>Features - Donna Legal</title>
        <meta name="description" content="Browse available legal features" />
        <meta property="og:title" content="Features - Donna Legal" />
      </Head>
      
      <Layout>
        <ErrorBoundary>
          <div className="container mx-auto px-4 py-8">
            <PageHeader 
              title="Features"
              description="Available legal research tools"
            />
            
            <FeatureList 
              features={data} 
              onFeatureSelect={(id) => router.push(`/feature/${id}`)}
            />
          </div>
        </ErrorBoundary>
      </Layout>
    </>
  )
}

// Server-side props (if needed)
export const getServerSideProps: GetServerSideProps<FeaturePageProps> = async (context) => {
  try {
    // Pre-fetch critical data
    const initialData = await fetchFeatures({ page: 1, limit: 20 })
    
    return {
      props: {
        initialData
      }
    }
  } catch (error) {
    console.error('Failed to fetch initial data:', error)
    
    return {
      props: {
        initialData: null
      }
    }
  }
}

export default FeaturePage
```

### Dynamic Route Page
```typescript
// pages/feature/[id].tsx - Dynamic feature detail page
import { GetServerSideProps, NextPage } from 'next'
import { useRouter } from 'next/router'
import { ParsedUrlQuery } from 'querystring'

interface FeatureDetailPageProps {
  feature: Feature | null
  notFound?: boolean
}

interface PageParams extends ParsedUrlQuery {
  id: string
}

const FeatureDetailPage: NextPage<FeatureDetailPageProps> = ({ 
  feature, 
  notFound 
}) => {
  const router = useRouter()
  
  // Handle not found
  if (notFound || !feature) {
    return (
      <Layout>
        <NotFoundState 
          title="Feature Not Found"
          message="The requested feature could not be found."
          onGoBack={() => router.push('/features')}
        />
      </Layout>
    )
  }
  
  // Handle loading state for client-side navigation
  if (router.isFallback) {
    return (
      <Layout>
        <FeatureDetailSkeleton />
      </Layout>
    )
  }
  
  return (
    <>
      <Head>
        <title>{feature.name} - Donna Legal</title>
        <meta name="description" content={feature.description} />
        <meta property="og:title" content={`${feature.name} - Donna Legal`} />
        <meta property="og:description" content={feature.description} />
      </Head>
      
      <Layout>
        <FeatureDetail 
          feature={feature}
          onBack={() => router.back()}
        />
      </Layout>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<
  FeatureDetailPageProps,
  PageParams
> = async ({ params }) => {
  if (!params?.id) {
    return { notFound: true }
  }
  
  try {
    const feature = await fetchFeature(params.id)
    
    if (!feature) {
      return { notFound: true }
    }
    
    return {
      props: { feature }
    }
  } catch (error) {
    console.error('Failed to fetch feature:', error)
    
    return {
      props: {
        feature: null,
        notFound: true
      }
    }
  }
}

export default FeatureDetailPage
```

## Authentication Patterns

### Protected Page Component
```typescript
// pages/dashboard.tsx - Protected page
import { useAuth } from '@clerk/nextjs'
import { useEffect } from 'react'
import { useRouter } from 'next/router'

const DashboardPage: NextPage = () => {
  const { isLoaded, isSignedIn, userId } = useAuth()
  const router = useRouter()
  
  // Redirect if not authenticated
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/sign-in')
    }
  }, [isLoaded, isSignedIn, router])
  
  // Show loading while auth is loading
  if (!isLoaded) {
    return (
      <Layout>
        <AuthLoadingSpinner />
      </Layout>
    )
  }
  
  // Show login redirect
  if (!isSignedIn) {
    return (
      <Layout>
        <RedirectMessage message="Redirecting to login..." />
      </Layout>
    )
  }
  
  return (
    <>
      <Head>
        <title>Dashboard - Donna Legal</title>
        <meta name="description" content="Your legal dashboard" />
      </Head>
      
      <Layout>
        <DashboardContent userId={userId} />
      </Layout>
    </>
  )
}

export default DashboardPage
```

### Higher-Order Component for Auth
```typescript
// hoc/withAuth.tsx - Reusable auth wrapper
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect } from 'react'

export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: { redirectTo?: string } = {}
) {
  const AuthenticatedComponent: React.FC<P> = (props) => {
    const { isLoaded, isSignedIn } = useAuth()
    const router = useRouter()
    const { redirectTo = '/sign-in' } = options
    
    useEffect(() => {
      if (isLoaded && !isSignedIn) {
        router.push(redirectTo)
      }
    }, [isLoaded, isSignedIn, router])
    
    if (!isLoaded) {
      return <AuthLoadingState />
    }
    
    if (!isSignedIn) {
      return <RedirectingState />
    }
    
    return <WrappedComponent {...props} />
  }
  
  AuthenticatedComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name})`
  
  return AuthenticatedComponent
}

// Usage
export default withAuth(DashboardPage)
```

## Layout Integration Patterns

### Layout Component Usage
```typescript
// components/Layout/Layout.tsx - Main layout wrapper
interface LayoutProps {
  children: React.ReactNode
  sidebar?: boolean
  header?: boolean
  footer?: boolean
  className?: string
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  sidebar = true,
  header = true,  
  footer = true,
  className = ''
}) => {
  return (
    <div className={`min-h-screen bg-bg_color-page ${className}`}>
      {header && <Header />}
      
      <div className="flex">
        {sidebar && <Sidebar />}
        
        <main className={`flex-1 ${sidebar ? 'ml-64' : ''}`}>
          {children}
        </main>
      </div>
      
      {footer && <Footer />}
    </div>
  )
}

// Specialized layouts for different page types
export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Layout sidebar={false} footer={false}>
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8">
        {children}
      </div>
    </div>
  </Layout>
)

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Layout sidebar={true}>
    <div className="p-6">
      {children}
    </div>
  </Layout>
)
```

## SEO & Meta Tag Patterns

### Dynamic SEO Component
```typescript
// components/SEO/PageSEO.tsx - Reusable SEO component
interface PageSEOProps {
  title: string
  description: string
  canonical?: string
  image?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
}

export const PageSEO: React.FC<PageSEOProps> = ({
  title,
  description,
  canonical,
  image = '/img/og-default.png',
  type = 'website',
  publishedTime,
  modifiedTime
}) => {
  const router = useRouter()
  const fullTitle = `${title} - Donna Legal`
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}${router.asPath}`
  
  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonical || url} />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Donna Legal" />
      
      {/* Article specific */}
      {type === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {type === 'article' && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': type === 'article' ? 'Article' : 'WebPage',
            headline: title,
            description,
            url,
            image,
            publisher: {
              '@type': 'Organization',
              name: 'Donna Legal',
              logo: {
                '@type': 'ImageObject',
                url: `${process.env.NEXT_PUBLIC_SITE_URL}/img/logo.png`
              }
            }
          })
        }}
      />
    </Head>
  )
}

// Usage in pages
const FeaturePage = () => (
  <>
    <PageSEO
      title="Legal Features"
      description="Comprehensive legal research tools and case management features"
      canonical="/features"
    />
    <Layout>
      {/* Page content */}
    </Layout>
  </>
)
```

## Error Handling Patterns

### Custom Error Pages
```typescript
// pages/_error.tsx - Custom error page
import { NextPageContext } from 'next'

interface ErrorProps {
  statusCode: number
  hasGetInitialPropsRun?: boolean
  err?: Error
}

const ErrorPage: NextPage<ErrorProps> = ({ statusCode }) => {
  const getErrorMessage = (code: number): string => {
    switch (code) {
      case 404:
        return 'Page not found'
      case 500:
        return 'Internal server error'
      case 403:
        return 'Access forbidden'
      default:
        return 'An error occurred'
    }
  }
  
  return (
    <>
      <Head>
        <title>Error {statusCode} - Donna Legal</title>
        <meta name="robots" content="noindex" />
      </Head>
      
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-300 mb-4">
              {statusCode}
            </h1>
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">
              {getErrorMessage(statusCode)}
            </h2>
            <p className="text-gray-600 mb-8">
              Sorry, something went wrong. Please try again later.
            </p>
            <Link href="/">
              <a className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                Go Home
              </a>
            </Link>
          </div>
        </div>
      </Layout>
    </>
  )
}

ErrorPage.getInitialProps = ({ res, err }: NextPageContext): ErrorProps => {
  const statusCode = res ? res.statusCode : err ? err.statusCode ?? 500 : 404
  return { statusCode }
}

export default ErrorPage
```

### 404 Page
```typescript
// pages/404.tsx - Custom 404 page
const NotFoundPage: NextPage = () => (
  <>
    <PageSEO
      title="Page Not Found"
      description="The page you're looking for doesn't exist"
    />
    
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          
          <div className="space-y-4">
            <Link href="/">
              <a className="block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                Go Home
              </a>
            </Link>
            <button
              onClick={() => window.history.back()}
              className="block w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </Layout>
  </>
)

export default NotFoundPage
```

## Performance Optimization

### Code Splitting
```typescript
// Dynamic imports for better performance
import dynamic from 'next/dynamic'

// Lazy load heavy components
const HeavyChart = dynamic(
  () => import('@/components/Charts/HeavyChart'),
  { 
    loading: () => <ChartSkeleton />,
    ssr: false 
  }
)

const HeavyModal = dynamic(
  () => import('@/components/Modals/HeavyModal'),
  { loading: () => <div>Loading...</div> }
)

// Conditional loading
const AdminPanel = dynamic(
  () => import('@/components/Admin/AdminPanel'),
  { ssr: false }
)

const DashboardPage = () => {
  const { user } = useAuth()
  const [showModal, setShowModal] = useState(false)
  
  return (
    <Layout>
      <HeavyChart data={chartData} />
      
      {user?.role === 'admin' && <AdminPanel />}
      
      {showModal && (
        <HeavyModal onClose={() => setShowModal(false)} />
      )}
    </Layout>
  )
}
```

### Image Optimization
```typescript
import Image from 'next/image'

// Optimized image usage
const FeaturePage = () => (
  <Layout>
    <div className="relative w-full h-64">
      <Image
        src="/img/feature-hero.jpg"
        alt="Feature overview"
        fill
        priority
        className="object-cover rounded-lg"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
      {features.map((feature) => (
        <div key={feature.id} className="relative h-48">
          <Image
            src={feature.image}
            alt={feature.name}
            fill
            className="object-cover rounded-lg"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      ))}
    </div>
  </Layout>
)
```

## Task-Specific Implementation Guidelines

### Creating New Page (20-25 min task)
1. **Step 1**: Create page file with basic structure (8 min)
2. **Step 2**: Add SEO meta tags and layout (7 min)
3. **Step 3**: Implement loading/error states (5 min)
4. **Step 4**: Add any required server-side props (5 min)

### Adding Authentication to Page (15-20 min task)
1. **Step 1**: Add auth check with useAuth (8 min)
2. **Step 2**: Handle loading/redirect states (7 min)
3. **Step 3**: Test auth flow (5 min)

### Implementing Dynamic Route (20-25 min task)
1. **Step 1**: Create [param].tsx file (8 min)
2. **Step 2**: Add getServerSideProps with param handling (10 min)
3. **Step 3**: Handle not found cases (7 min)

## Quality Checklist for Pages

### Before Implementation
```
[ ] Task broken into <25 min chunks
[ ] Page purpose and flow defined
[ ] Authentication requirements identified
[ ] SEO requirements planned
[ ] Layout pattern chosen
[ ] Data fetching strategy decided
```

### After Implementation
```
[ ] yarn lint:fix passed
[ ] yarn format applied
[ ] yarn type-check passed
[ ] SEO meta tags implemented
[ ] Loading states handled
[ ] Error states handled
[ ] Authentication working (if required)
[ ] Mobile responsiveness verified
[ ] Image optimization applied
[ ] Code splitting used for heavy components
[ ] Page size under 150 lines
```

### Page Specific Checks
```
[ ] Head tags properly configured
[ ] Layout components used consistently
[ ] Dynamic routes handle all cases
[ ] Server-side props return proper types
[ ] Error boundaries implemented
[ ] Not found states handled gracefully
[ ] Performance optimizations applied
[ ] Accessibility standards met
[ ] Navigation works correctly
[ ] Auth redirects function properly
```

---

**Remember**: Keep pages focused, handle all states gracefully, optimize for SEO and performance, and maintain consistent layout patterns across the application.