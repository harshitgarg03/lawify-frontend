import { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '@clerk/nextjs'
import { useSelector } from 'react-redux'
import { FiShield, FiClock, FiCheck, FiStar, FiUsers, FiTrendingUp } from 'react-icons/fi'

import Layout from '@components/Layout/Layout'
import { PricingTiers, SubscriptionStatus } from '@components/Subscription'
import LoadingOverlay from '@components/Loader/LoadingOverlay'
import {
  useUserSubscription,
  useCreatePaymentIntent,
  useCreateSubscription
} from '@api/subscriptions'
import { useToast } from '@apideck/components'
import type { RootState } from '@redux/store'
import { SUBSCRIPTION_PLANS } from '@models/subscription'

const PricingPage: NextPage = () => {
  const router = useRouter()
  const { isSignedIn, isLoaded: authLoaded } = useAuth()
  const { addToast } = useToast()

  const userId = useSelector((state: RootState) => state.user.id)
  const [, setSelectedPlan] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // Fetch user subscription
  const {
    data: subscription,
    isLoading: subscriptionLoading,
    error: subscriptionError
  } = useUserSubscription(userId)

  // Mutations
  const createPaymentIntentMutation = useCreatePaymentIntent()
  const createSubscriptionMutation = useCreateSubscription()

  useEffect(() => {
    if (authLoaded && !isSignedIn) {
      router.push('/sign-in?redirect=/pricing')
    }
  }, [authLoaded, isSignedIn, router])

  const handleSelectPlan = async (planId: string) => {
    if (!userId) {
      addToast({
        title: 'Authentication Required',
        description: 'Please sign in to subscribe to a plan.',
        type: 'error'
      })
      return
    }

    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId)
    if (!plan) {
      addToast({
        title: 'Plan Not Found',
        description: 'The selected plan could not be found.',
        type: 'error'
      })
      return
    }

    // If user already has this tier, don't proceed
    if (subscription?.tier === plan.tier) {
      addToast({
        title: 'Already Subscribed',
        description: `You are already subscribed to the ${plan.name} plan.`,
        type: 'info'
      })
      return
    }

    setSelectedPlan(planId)
    setIsProcessing(true)

    try {
      // Create payment intent
      await createPaymentIntentMutation.mutateAsync({
        userId,
        tier: plan.tier,
        currency: 'usd'
      })

      // In a real implementation, you would now show the payment form
      // For now, we'll simulate a successful payment
      setTimeout(async () => {
        try {
          await createSubscriptionMutation.mutateAsync({
            userId,
            tier: plan.tier,
            paymentMethodId: 'pm_mock_success'
          })

          addToast({
            title: 'Subscription Created',
            description: `Successfully subscribed to the ${plan.name} plan!`,
            type: 'success'
          })
        } catch (error) {
          addToast({
            title: 'Subscription Failed',
            description: 'Failed to create subscription. Please try again.',
            type: 'error'
          })
        } finally {
          setIsProcessing(false)
          setSelectedPlan(null)
        }
      }, 2000)
    } catch (error) {
      addToast({
        title: 'Payment Setup Failed',
        description: 'Failed to setup payment. Please try again.',
        type: 'error'
      })
      setIsProcessing(false)
      setSelectedPlan(null)
    }
  }

  const handleManageSubscription = () => {
    // In a real implementation, this would open the customer portal
    addToast({
      title: 'Manage Subscription',
      description: 'Redirecting to subscription management...',
      type: 'info'
    })
  }

  const handleUpgrade = () => {
    // Scroll to pricing tiers
    const pricingSection = document.getElementById('pricing-tiers')
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Show loading while auth is loading
  if (!authLoaded) {
    return (
      <Layout>
        <LoadingOverlay />
      </Layout>
    )
  }

  // Redirect if not authenticated
  if (!isSignedIn) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-600">Redirecting to sign in...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <>
      <Head>
        <title>Pricing - Donna Legal AI Platform</title>
        <meta
          name="description"
          content="Choose the perfect AI-powered subscription plan for your legal practice. Flexible pricing with features that scale with your needs. Start with a 14-day free trial."
        />
        <meta property="og:title" content="Pricing - Donna Legal AI Platform" />
        <meta
          property="og:description"
          content="AI-powered legal tools with flexible pricing. 14-day free trial included."
        />
        <meta property="og:image" content="/img/pricing-og.png" />
        <meta
          name="keywords"
          content="legal AI, case management, legal research, subscription pricing"
        />
      </Head>

      <Layout>
        <div className="relative">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 pointer-events-none" />

          <div className="relative">
            {/* Hero Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full text-sm font-medium text-gray-700 mb-8">
                  <FiStar className="w-4 h-4 text-yellow-500" />
                  <span>AI-Powered Legal Platform</span>
                </div>

                {/* Main headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                  Pricing That{' '}
                  <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Scales
                  </span>
                  <br className="hidden sm:block" />
                  With Your Practice
                </h1>

                <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                  From solo practitioners to large firms, our AI-powered legal tools adapt to your
                  workflow. Start with a free trial and scale as you grow.
                </p>

                {/* Stats */}
                <div className="flex items-center justify-center gap-8 text-sm text-gray-600 mb-12">
                  <div className="flex items-center gap-2">
                    <FiUsers className="w-5 h-5 text-blue-500" />
                    <span className="font-medium">10,000+</span>
                    <span>Legal professionals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiTrendingUp className="w-5 h-5 text-green-500" />
                    <span className="font-medium">95%</span>
                    <span>Customer satisfaction</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiClock className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">50%</span>
                    <span>Time saved on research</span>
                  </div>
                </div>
              </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Current subscription status */}
              {subscription && (
                <div className="mb-16">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Current Plan</h2>
                    <p className="text-gray-600">
                      Manage your subscription or upgrade to unlock more features
                    </p>
                  </div>
                  <SubscriptionStatus
                    subscription={subscription}
                    onManageSubscription={handleManageSubscription}
                    onUpgrade={handleUpgrade}
                  />
                </div>
              )}

              {/* Error state */}
              {subscriptionError && (
                <div className="mb-12 max-w-2xl mx-auto">
                  <div className="bg-red-50 border-l-4 border-red-400 rounded-xl p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FiShield className="w-4 h-4 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-red-800 mb-1">
                          Unable to Load Subscription
                        </h3>
                        <p className="text-red-700 text-sm">
                          We couldn&apos;t load your subscription information. Please refresh the
                          page or contact support if the issue persists.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Pricing tiers */}
              <section id="pricing-tiers" className="mb-24">
                <PricingTiers
                  currentTier={subscription?.tier}
                  onSelectPlan={handleSelectPlan}
                  loading={subscriptionLoading || isProcessing}
                />
              </section>

              {/* Enhanced Trust Section */}
              <section className="mb-24">
                <div className="text-center mb-16">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Trusted by Legal Professionals Worldwide
                  </h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Join thousands of legal professionals who trust our platform with their most
                    important cases.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  {[
                    {
                      icon: <FiShield className="w-8 h-8" />,
                      title: 'Enterprise Security',
                      stat: '256-bit',
                      description: 'SSL encryption with SOC 2 compliance',
                      color: 'text-blue-600'
                    },
                    {
                      icon: <FiClock className="w-8 h-8" />,
                      title: 'Reliable Uptime',
                      stat: '99.9%',
                      description: 'SLA with 24/7 monitoring and support',
                      color: 'text-green-600'
                    },
                    {
                      icon: <FiUsers className="w-8 h-8" />,
                      title: 'Expert Support',
                      stat: '24/7',
                      description: 'Legal technology specialists available',
                      color: 'text-purple-600'
                    }
                  ].map((item, index) => (
                    <div key={index} className="text-center group">
                      <div className="relative">
                        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center group-hover:from-gray-100 group-hover:to-gray-200 transition-all duration-300">
                          <div
                            className={`${item.color} group-hover:scale-110 transition-transform duration-300`}
                          >
                            {item.icon}
                          </div>
                        </div>
                        <div className="text-4xl font-bold text-gray-900 mb-2">{item.stat}</div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Additional trust indicators */}
                <div className="mt-16 text-center">
                  <div className="inline-flex items-center gap-8 px-8 py-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiCheck className="w-4 h-4 text-green-500" />
                      <span>GDPR Compliant</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiCheck className="w-4 h-4 text-green-500" />
                      <span>ISO 27001 Certified</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiCheck className="w-4 h-4 text-green-500" />
                      <span>Attorney-Client Privilege Protected</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Processing overlay */}
            {isProcessing && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 shadow-2xl">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                      <div className="w-8 h-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      Processing Your Subscription
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Please wait while we set up your account and process your payment securely.
                    </p>
                    <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                      <FiShield className="w-4 h-4" />
                      <span>Secure payment processing</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Layout>
    </>
  )
}

export default PricingPage
