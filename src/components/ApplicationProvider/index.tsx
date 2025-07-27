import { ReactNode } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import { useAuthSync } from '@hooks/useAuthSync'
import { useConversations } from '@api/conversations'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useCaseTemplates } from '@api/case'
import { useVaultFiles } from '@api/vault'
import { useScanSheets } from '@api/scan'
import { useUserCalls } from '@api/scribe'
import { useUserCnrQueueStatus } from '@api/caseSearch'
import { useUserMobileNumbers } from '@api/mobileNumbers'
import { useUserSubscription } from '@api/subscriptions'

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)

  useAuthSync()
  useCaseTemplates()
  useConversations(clerkUserId)
  useVaultFiles(clerkUserId)
  useScanSheets(clerkUserId)
  useUserCalls(clerkUserId)
  useUserMobileNumbers(clerkUserId)
  useUserCnrQueueStatus(clerkUserId)
  useUserSubscription(clerkUserId)

  return <Elements stripe={stripePromise}>{children}</Elements>
}

export default ApplicationProvider
