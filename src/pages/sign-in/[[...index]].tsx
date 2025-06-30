import { SignIn } from '@clerk/nextjs'
import Layout from '@components/Layout/Layout'

export default function Page() {
  return (
    <Layout>
      <div className="flex-grow flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Simple Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Welcome back</h1>
            <p className="text-gray-600">Sign in to your Lexi account</p>
          </div>

          {/* Clean Clerk SignIn */}
          <div>
            <SignIn
              appearance={{
                elements: {
                  rootBox: 'w-full',
                  headerTitle: 'sr-only',
                  headerSubtitle: 'sr-only'
                }
              }}
            />
          </div>
        </div>
      </div>
    </Layout>
  )
}
