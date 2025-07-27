import React from 'react'
import { FiStar, FiZap, FiAward, FiShield } from 'react-icons/fi'
import type { SubscriptionTier } from '@models/subscription'
import { getTierDisplayName } from '@utils/stripe'

interface SubscriptionBadgeProps {
  tier: SubscriptionTier
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'premium' | 'minimal'
  showIcon?: boolean
  animated?: boolean
  className?: string
}

export const SubscriptionBadge: React.FC<SubscriptionBadgeProps> = ({
  tier,
  size = 'md',
  variant = 'default',
  showIcon = true,
  animated = false,
  className = ''
}) => {
  const tierName = getTierDisplayName(tier)

  const getIconComponent = () => {
    switch (tier) {
      case 'PLUS':
        return FiStar
      case 'PRO':
        return FiZap
      case 'ENTERPRISE':
        return FiAward
      default:
        return FiStar
    }
  }

  const getSizeClasses = () => {
    const sizes = {
      sm: {
        padding: 'px-2.5 py-1',
        text: 'text-xs',
        icon: 'w-3 h-3',
        gap: 'gap-1'
      },
      md: {
        padding: 'px-3 py-1.5',
        text: 'text-sm',
        icon: 'w-4 h-4',
        gap: 'gap-1.5'
      },
      lg: {
        padding: 'px-4 py-2',
        text: 'text-base',
        icon: 'w-5 h-5',
        gap: 'gap-2'
      }
    }
    return sizes[size]
  }

  const getVariantStyles = () => {
    const sizeConfig = getSizeClasses()

    if (variant === 'minimal') {
      const minimalStyles = {
        PLUS: 'bg-blue-50 text-blue-700 border border-blue-200',
        PRO: 'bg-purple-50 text-purple-700 border border-purple-200',
        ENTERPRISE: 'bg-yellow-50 text-yellow-700 border border-yellow-200'
      }
      return `inline-flex items-center ${sizeConfig.gap} ${sizeConfig.padding} ${sizeConfig.text} font-medium rounded-lg ${minimalStyles[tier]}`
    }

    if (variant === 'premium') {
      const premiumStyles = {
        PLUS: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25',
        PRO: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25',
        ENTERPRISE:
          'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg shadow-yellow-500/25'
      }
      return `inline-flex items-center ${sizeConfig.gap} ${sizeConfig.padding} ${sizeConfig.text} font-semibold rounded-xl ${premiumStyles[tier]}`
    }

    // Default variant
    const defaultStyles = {
      PLUS: 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border border-blue-200',
      PRO: 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border border-purple-200',
      ENTERPRISE:
        'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border border-yellow-200'
    }
    return `inline-flex items-center ${sizeConfig.gap} ${sizeConfig.padding} ${sizeConfig.text} font-medium rounded-full ${defaultStyles[tier]}`
  }

  const getAnimationClasses = () => {
    if (!animated) return ''
    return 'transition-all duration-200 hover:scale-105 hover:shadow-md'
  }

  const IconComponent = getIconComponent()
  const sizeConfig = getSizeClasses()

  return (
    <span className={`${getVariantStyles()} ${getAnimationClasses()} ${className}`}>
      {showIcon && (
        <div
          className={`flex items-center justify-center ${
            animated ? 'transition-transform duration-200 group-hover:rotate-12' : ''
          }`}
        >
          <IconComponent className={sizeConfig.icon} />
        </div>
      )}
      <span className="font-medium">{tierName}</span>
      {variant === 'premium' && (
        <div className="flex items-center justify-center">
          <FiShield className={`${sizeConfig.icon} opacity-80`} />
        </div>
      )}
    </span>
  )
}
