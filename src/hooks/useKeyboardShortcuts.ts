import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { toggleSidebar } from '@redux/slices/configSlice'

interface ShortcutCommand {
  key: string
  metaKey?: boolean
  ctrlKey?: boolean
  action: () => void
}

export const useKeyboardShortcuts = () => {
  const dispatch = useDispatch()

  const shortcuts: ShortcutCommand[] = [
    {
      key: 'b',
      metaKey: true, // Command key on Mac
      action: () => dispatch(toggleSidebar())
    }
    // Add more shortcuts here in the future
  ]

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      shortcuts.forEach((shortcut) => {
        if (
          event?.key?.toLowerCase() === shortcut?.key?.toLowerCase() &&
          (!shortcut?.metaKey || event?.metaKey) &&
          (!shortcut?.ctrlKey || event?.ctrlKey)
        ) {
          event.preventDefault()
          shortcut.action()
        }
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dispatch])
}
