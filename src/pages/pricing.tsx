import { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '@clerk/nextjs'
import { useSelector } from 'react-redux'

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
        <title>Pricing - Donna Legal</title>
        <meta
          name="description"
          content="Choose the perfect subscription plan for your legal practice. Flexible pricing with features that scale with your needs."
        />
        <meta property="og:title" content="Pricing - Donna Legal" />
        <meta
          property="og:description"
          content="Choose the perfect subscription plan for your legal practice."
        />
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Current subscription status */}
          {subscription && (
            <div className="mb-12">
              <SubscriptionStatus
                subscription={subscription}
                onManageSubscription={handleManageSubscription}
                onUpgrade={handleUpgrade}
              />
            </div>
          )}

          {/* Error state */}
          {subscriptionError && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700">
                Failed to load subscription information. Please refresh the page.
              </p>
            </div>
          )}

          {/* Pricing tiers */}
          <div id="pricing-tiers">
            <PricingTiers
              currentTier={subscription?.tier}
              onSelectPlan={handleSelectPlan}
              loading={subscriptionLoading || isProcessing}
            />
          </div>

          {/* Processing overlay */}
          {isProcessing && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-8 max-w-sm mx-4">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
                  <p className="text-gray-600">Please wait while we process your subscription...</p>
                </div>
              </div>
            </div>
          )}

          {/* Trust indicators */}
          <div className="mt-16 text-center">
            <div className="max-w-4xl mx-auto">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                Trusted by Legal Professionals
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center justify-center p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-2">256-bit</div>
                    <div className="text-sm text-gray-600">SSL Encryption</div>
                  </div>
                </div>

                <div className="flex items-center justify-center p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-2">99.9%</div>
                    <div className="text-sm text-gray-600">Uptime SLA</div>
                  </div>
                </div>

                <div className="flex items-center justify-center p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-2">24/7</div>
                    <div className="text-sm text-gray-600">Support Available</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}

export default PricingPage
