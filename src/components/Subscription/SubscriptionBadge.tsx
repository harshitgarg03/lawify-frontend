import React from 'react'
import { FiStar, FiZap, FiAward } from 'react-icons/fi'
import type { SubscriptionTier } from '@models/subscription'
import { getTierDisplayName } from '@utils/stripe'

interface SubscriptionBadgeProps {
  tier: SubscriptionTier
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export const SubscriptionBadge: React.FC<SubscriptionBadgeProps> = ({
  tier,
  size = 'md',
  showIcon = true,
  className = ''
}) => {
  const tierName = getTierDisplayName(tier)

  const getIconComponent = () => {
    switch (tier) {
      case 'plus':
        return FiStar
      case 'pro':
        return FiZap
      case 'enterprise':
        return FiAward
      default:
        return FiStar
    }
  }

  const getStyles = () => {
    const baseClasses = 'inline-flex items-center gap-1 rounded-full font-medium'

    const sizeClasses = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-3 py-1 text-sm',
      lg: 'px-4 py-2 text-base'
    }

    const tierClasses = {
      plus: 'bg-blue-100 text-blue-800',
      pro: 'bg-purple-100 text-purple-800',
      enterprise: 'bg-yellow-100 text-yellow-800'
    }

    return `${baseClasses} ${sizeClasses[size]} ${tierClasses[tier]}`
  }

  const IconComponent = getIconComponent()

  return (
    <span className={`${getStyles()} ${className}`}>
      {showIcon && <IconComponent className="w-3 h-3" />}
      {tierName}
    </span>
  )
}
