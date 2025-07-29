import Button from '@components/Button/Button'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { UserButton } from '@clerk/nextjs'
import { FiSidebar } from 'react-icons/fi'
import IconButton from '@components/Button/IconButton'
import { useDispatch, useSelector } from 'react-redux'
import { toggleSidebar } from '@redux/slices/configSlice'
import { RootState } from '@redux/store'
import NewChatButton from '@components/Button/NewChatButton'
import { SubscriptionBadge } from '@components/Subscription'
import { UsageProgressBar } from '@components/Usage'
import { useUserSubscription } from '@api/subscriptions'
import { useUsageStats } from '@api/usage'
import { useUsageLimitModal } from '@hooks/useUsageLimitModal'
import { HOME_PAGE_ROUTE, PHONE_NUMBERS_PAGE_ROUTE } from '@constants/pages.constants'

const Header = () => {
  const { isSignedIn } = useAuth()
  const dispatch = useDispatch()
  const { isSidebarOpen } = useSelector((state: RootState) => state.config)
  const { clerkUserId } = useSelector((state: RootState) => state.user)

  // Fetch subscription data
  const { data: subscription } = useUserSubscription(clerkUserId)
  const { usage, stats, isLoading: isUsageLoading } = useUsageStats(clerkUserId)
  const { showUsageLimitModal } = useUsageLimitModal()

  const handleSidebarClick = () => {
    dispatch(toggleSidebar())
  }

  return (
    <div className="flex flex-row px-4 py-2 items-center gap-1">
      {/* Side Bar Button */}
      {isSignedIn && !isSidebarOpen && (
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />
      )}

      {/* New Chat Button */}
      {!isSidebarOpen && <NewChatButton />}

      {/* Lexi Logo */}
      <Link
        href={HOME_PAGE_ROUTE}
        className="text-xl font-medium p-2 hover:bg-bg_color-hover rounded-md"
      >
        Lexi
      </Link>

      <div className="ml-auto flex items-center gap-3">
        {/* Usage Progress Bar - Only for non-subscribed users */}
        {isSignedIn && usage && stats && !usage.isSubscribed && !isUsageLoading && (
          <UsageProgressBar
            usage={usage}
            stats={stats}
            onClick={showUsageLimitModal}
            className="hover:opacity-90 transition-opacity"
          />
        )}

        {/* Subscription Badge */}
        {isSignedIn && subscription && (
          <Link href="/pricing">
            <div className="cursor-pointer">
              <SubscriptionBadge
                tier={subscription.tier}
                size="sm"
                className="hover:opacity-80 transition-opacity"
              />
            </div>
          </Link>
        )}

        {isSignedIn ? (
          // User Button
          <UserButton
            appearance={{
              elements: {
                userButtonPopoverCard:
                  'w-64 bg-white border border-border_color-primary shadow-lg rounded-lg',
                userButtonPopoverActions: 'flex flex-col gap-1 p-2',
                userButtonPopoverActionButton:
                  'w-full text-left px-4 py-2.5 hover:bg-bg_color-hover rounded-md text-text_color-primary font-medium',
                userButtonPopoverFooter: 'hidden',
                userButtonBox: 'flex items-center gap-2',
                userButtonTrigger:
                  'focus:shadow-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full',
                userPreview: 'flex items-center gap-2',
                userPreviewTextContainer: 'flex flex-col',
                userPreviewMainIdentifier: 'text-text_color-primary font-medium',
                userPreviewSecondaryIdentifier: 'text-text_color-secondary text-sm',
                avatarBox: 'w-8 h-8 rounded-full',
                avatarImage: 'rounded-full'
              }
            }}
            userProfileUrl={PHONE_NUMBERS_PAGE_ROUTE}
            showName={true}
          />
        ) : (
          // Sign In Button
          <Link href="/sign-in">
            <Button text="Sign In" bg="black" />
          </Link>
        )}
      </div>
    </div>
  )
}

export default Header
