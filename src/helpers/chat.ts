/**
 * Parses a message in "username: message" format
 * @param rawMessage - The raw message string
 * @returns Object containing username and message content
 */
export const parseUserMessage = (rawMessage: string) => {
  const colonIndex = rawMessage.indexOf(':')

  if (colonIndex === -1) {
    // If no colon found, treat entire message as content with unknown user
    return {
      username: 'Unknown',
      message: rawMessage.trim()
    }
  }

  const username = rawMessage.substring(0, colonIndex).trim()
  const message = rawMessage.substring(colonIndex + 1).trim()

  return {
    username: username || 'Unknown',
    message
  }
}

/**
 * Generates initials from a username
 * @param username - The username to generate initials from
 * @returns Up to 2 initials in uppercase
 */
export const generateInitials = (username: string): string => {
  if (!username || username.trim() === '') {
    return 'U'
  }

  const words = username.trim().split(/\s+/)

  if (words.length === 1) {
    // Single word: take first character or first 2 characters if it's short
    return words[0].charAt(0).toUpperCase()
  }

  // Multiple words: take first character of first two words
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

/**
 * Color palette for user avatars with bright initials on light backgrounds
 */
const PASTEL_COLORS = [
  {
    avatar: 'bg-blue-100 text-blue-600',
    bubble: 'bg-blue-100'
  },
  {
    avatar: 'bg-red-50 text-red-600',
    bubble: 'bg-red-100'
  },
  {
    avatar: 'bg-green-50 text-green-600',
    bubble: 'bg-green-100'
  },
  {
    avatar: 'bg-gray-100 text-gray-700',
    bubble: 'bg-gray-100'
  },
  {
    avatar: 'bg-purple-50 text-purple-600',
    bubble: 'bg-purple-100'
  },
  {
    avatar: 'bg-yellow-50 text-yellow-600',
    bubble: 'bg-yellow-100'
  },
  {
    avatar: 'bg-pink-50 text-pink-600',
    bubble: 'bg-pink-100'
  },
  {
    avatar: 'bg-indigo-50 text-indigo-600',
    bubble: 'bg-indigo-100'
  }
] as const

/**
 * Generates consistent color styles for a username using hash
 * @param username - The username to generate color for
 * @returns Object with avatar and bubble color classes
 */
export const getUserColor = (username: string) => {
  // Simple hash function to get consistent color for same username
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    const char = username.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }

  // Use absolute value and modulo to get color index
  const colorIndex = Math.abs(hash) % PASTEL_COLORS.length
  return PASTEL_COLORS[colorIndex]
}

/**
 * Creates a user object with parsed message data and styling
 * @param rawMessage - The raw message string
 * @returns User object with message, avatar, and styling information
 */
export const createUserMessage = (rawMessage: string) => {
  const { username, message } = parseUserMessage(rawMessage)
  const initials = generateInitials(username)
  const colors = getUserColor(username)

  return {
    username,
    message,
    initials,
    avatarClasses: colors.avatar,
    bubbleClasses: colors.bubble
  }
}
