// Local storage keys for sidebar persistence
const SIDEBAR_STATE_KEY = 'lawify-sidebar-state'

interface PersistedSidebarState {
  activeSectionSidebar: string | null
  isSectionSidebarCollapsed: boolean
}

// Save sidebar state to localStorage (client-side only)
export const saveSidebarState = (state: PersistedSidebarState): void => {
  // Check if we're in the browser environment
  if (typeof window === 'undefined') {
    return
  }

  try {
    const serialized = JSON.stringify(state)
    localStorage.setItem(SIDEBAR_STATE_KEY, serialized)
  } catch (error) {
    console.warn('Failed to save sidebar state to localStorage:', error)
  }
}

// Load sidebar state from localStorage (client-side only)
export const loadSidebarState = (): PersistedSidebarState | null => {
  // Check if we're in the browser environment
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const serialized = localStorage.getItem(SIDEBAR_STATE_KEY)
    if (serialized === null) return null

    const parsed = JSON.parse(serialized)

    // Validate the structure
    if (typeof parsed === 'object' && parsed !== null) {
      return {
        activeSectionSidebar: parsed.activeSectionSidebar || null,
        isSectionSidebarCollapsed: Boolean(parsed.isSectionSidebarCollapsed)
      }
    }

    return null
  } catch (error) {
    console.warn('Failed to load sidebar state from localStorage:', error)
    return null
  }
}

// Clear saved sidebar state (client-side only)
export const clearSidebarState = (): void => {
  // Check if we're in the browser environment
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.removeItem(SIDEBAR_STATE_KEY)
  } catch (error) {
    console.warn('Failed to clear sidebar state from localStorage:', error)
  }
}
