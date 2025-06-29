import { SignIn } from '@clerk/nextjs'
import Head from 'next/head'
import Image from 'next/image'

export default function Page() {
  return (
    <>
      <Head>
        <title>Sign In | Lexi</title>
        <meta name="description" content="Sign in to your Lexi account" />
        <link rel="icon" href="/img/logos/lexi.png" />
      </Head>
      <div className="min-h-screen font-basier-circle bg-bg_color-page antialiased">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
          {/* Left Panel: Branding */}
          <div className="hidden lg:flex flex-col items-center justify-center bg-gray-900 text-white p-12">
            <div className="w-full max-w-md">
              <Image
                src="/img/logos/lexi.png"
                alt="Lexi Logo"
                width={80}
                height={80}
                className="mb-8"
              />
              <h1 className="text-4xl font-bold text-white mb-4">Welcome to Lexi</h1>
              <p className="text-lg text-gray-300">
                Your AI-powered legal counsel. Making legal help affordable and accessible to all.
              </p>
            </div>
          </div>

          {/* Right Panel: Sign In Form */}
          <div className="flex flex-col items-center justify-center bg-white p-8 lg:p-12">
            <div className="w-full max-w-sm">
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-2xl font-semibold text-text_color-primary mb-2">
                  Sign in to Lexi
                </h1>
                <p className="text-text_color-secondary text-sm">
                  Welcome back! Please enter your details.
                </p>
              </div>

              <SignIn
                path="/sign-in"
                routing="path"
                signUpUrl="/sign-up"
                appearance={{
                  variables: {
                    colorPrimary: '#6434d5' // primary-700
                  },
                  elements: {
                    card: 'bg-white rounded-2xl shadow-xl p-8',
                    header: 'hidden',
                    formFields: 'hidden',
                    formButtonPrimary: 'hidden',
                    dividerText: 'hidden',
                    footer: 'hidden',
                    socialButtons: 'flex flex-col sm:flex-row gap-4',
                    socialButtonsBlockButton:
                      'flex-1 border-border_color-primary hover:bg-bg_color-page rounded-lg'
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
