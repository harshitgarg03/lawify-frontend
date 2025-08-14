import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { hydrateSidebarState } from '@redux/slices/configSlice'

// Hook to hydrate sidebar state from localStorage after component mounts
export const useSidebarPersistence = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    // Only run on the client side after hydration
    dispatch(hydrateSidebarState())
  }, [dispatch])
}
