import React from 'react'
import { useNavigationStateClearing } from '@hooks/useNavigationStateClearing'

/**
 * NavigationStateClearer - Provider component that handles automatic Redux state clearing
 *
 * This component uses the useNavigationStateClearing hook to automatically clear
 * Redux state based on navigation patterns:
 * - Index page (/): Clears both conversations and files
 * - Conversation page (/conversation): Clears files only
 * - All other pages: No clearing
 *
 * This component renders nothing but provides global navigation state management.
 */
export const NavigationStateClearer: React.FC = () => {
  useNavigationStateClearing()
  return null
}

export default NavigationStateClearer
