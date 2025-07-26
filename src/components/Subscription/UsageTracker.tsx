import React from 'react'
import { FiFileText, FiUsers, FiBriefcase } from 'react-icons/fi'
import { useSubscriptionUsage } from '@api/subscriptions'

interface UsageTrackerProps {
  userId: number
  className?: string
}

interface UsageItemProps {
  icon: React.ReactNode
  label: string
  used: number
  limit?: number
  color: string
}

const UsageItem: React.FC<UsageItemProps> = ({ icon, label, used, limit, color }) => {
  const isUnlimited = limit === -1
  const percentage = isUnlimited ? 0 : Math.min((used / (limit || 1)) * 100, 100)
  const isNearLimit = percentage > 80

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center text-white`}
          >
            {icon}
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{label}</h4>
            <p className="text-sm text-gray-500">
              {used} {isUnlimited ? 'used' : `of ${limit}`}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">{used}</div>
          {!isUnlimited && (
            <div className={`text-sm ${isNearLimit ? 'text-red-500' : 'text-gray-500'}`}>
              {percentage.toFixed(0)}% used
            </div>
          )}
        </div>
      </div>

      {!isUnlimited && (
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              isNearLimit ? 'bg-red-500' : color.replace('bg-', 'bg-')
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  )
}

const UsageTrackerSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
        </div>
      ))}
    </div>
  </div>
)

const UsageError: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
    <h4 className="text-sm font-medium text-red-800 mb-2">Failed to load usage data</h4>
    <p className="text-sm text-red-600 mb-3">
      We couldn&apos;t fetch your current usage statistics. Please try again.
    </p>
    <button
      onClick={onRetry}
      className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
    >
      Retry
    </button>
  </div>
)

export const UsageTracker: React.FC<UsageTrackerProps> = ({ userId, className = '' }) => {
  const { data: usage, isLoading: loading, error, refetch } = useSubscriptionUsage(userId)

  if (loading) {
    return (
      <div className={className}>
        <UsageTrackerSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className={className}>
        <UsageError onRetry={() => refetch()} />
      </div>
    )
  }

  if (!usage) {
    return (
      <div className={className}>
        <div className="text-center py-8 text-gray-500">No usage data available</div>
      </div>
    )
  }

  const formatPeriod = (start: string, end: string): string => {
    const startDate = new Date(start)
    const endDate = new Date(end)

    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`
  }

  return (
    <div className={className}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Usage Statistics</h3>
        <p className="text-sm text-gray-600">
          Current billing period: {formatPeriod(usage.periodStart, usage.periodEnd)}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <UsageItem
          icon={<FiBriefcase className="w-5 h-5" />}
          label="Cases"
          used={usage.casesUsed}
          limit={50} // This should come from subscription limits
          color="bg-blue-500"
        />

        <UsageItem
          icon={<FiFileText className="w-5 h-5" />}
          label="Documents"
          used={usage.documentsUsed}
          limit={500} // This should come from subscription limits
          color="bg-green-500"
        />

        <UsageItem
          icon={<FiUsers className="w-5 h-5" />}
          label="Users"
          used={usage.usersUsed}
          limit={3} // This should come from subscription limits
          color="bg-purple-500"
        />
      </div>

      {/* Usage insights */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Usage Insights</h4>
        <div className="text-sm text-blue-800 space-y-1">
          {usage.casesUsed > 40 && (
            <p>• You&apos;re approaching your case limit. Consider upgrading to Pro.</p>
          )}
          {usage.documentsUsed > 400 && (
            <p>• High document usage detected. Pro plan offers unlimited documents.</p>
          )}
          {usage.usersUsed >= 3 && (
            <p>• You&apos;ve reached your user limit. Upgrade for more team members.</p>
          )}
          {usage.casesUsed <= 10 && usage.documentsUsed <= 50 && (
            <p>• You&apos;re well within your usage limits. Great job staying organized!</p>
          )}
        </div>
      </div>
    </div>
  )
}
