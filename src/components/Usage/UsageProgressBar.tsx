import React from 'react'
import { FiAlertCircle } from 'react-icons/fi'
import type { UsageResponse, UsageStats } from '@api/usage'

interface UsageProgressBarProps {
  usage: UsageResponse
  stats: UsageStats
  onClick: () => void
  className?: string
}

export const UsageProgressBar: React.FC<UsageProgressBarProps> = ({
  usage,
  stats,
  onClick,
  className = ''
}) => {
  const getProgressColor = () => {
    if (stats.isAtLimit) return 'text-red-500'
    if (stats.isNearLimit) return 'text-yellow-500'
    return 'text-blue-500'
  }

  const getBorderColor = () => {
    if (stats.isAtLimit) return 'border-red-200'
    if (stats.isNearLimit) return 'border-yellow-200'
    return 'border-blue-200'
  }

  const getHoverBgColor = () => {
    if (stats.isAtLimit) return 'hover:bg-red-50'
    if (stats.isNearLimit) return 'hover:bg-yellow-50'
    return 'hover:bg-blue-50'
  }

  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-2.5 py-1.5 rounded-md border transition-all duration-200
        ${getBorderColor()} ${getHoverBgColor()} hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
        ${className}
      `}
      aria-label={`Usage: ${usage.toolCallsUsed} of ${usage.toolCallsLimit} calls used. Click to view details.`}
    >
      {/* Circular Progress Indicator */}
      <div className="relative w-5 h-5 flex items-center justify-center">
        {/* Background Circle */}
        <svg className="w-5 h-5 transform -rotate-90" viewBox="0 0 20 20">
          <circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-gray-200"
          />
          {/* Progress Circle */}
          <circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={getProgressColor()}
            strokeDasharray={`${stats.percentage * 0.5} 50`}
            style={{
              transition: 'stroke-dasharray 0.3s ease-in-out'
            }}
          />
        </svg>

        {/* Warning Icon for At Limit */}
        {stats.isAtLimit && <FiAlertCircle className="absolute w-3 h-3 text-red-600" />}
      </div>

      {/* Usage Text - Single Line */}
      <span className="text-xs font-medium text-text_color-primary">
        {usage.toolCallsUsed}/{usage.toolCallsLimit}
      </span>
    </button>
  )
}

export default UsageProgressBar
