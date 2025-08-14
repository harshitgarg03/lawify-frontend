import { useCallback } from 'react'
import { useAppDispatch } from '@redux/store'
import { showUsageLimitModal } from '@redux/slices/modalSlice'

/**
 * Hook to trigger the usage limit modal
 * Use this in components where users might hit usage limits
 */
export const useUsageLimitModal = () => {
  const dispatch = useAppDispatch()

  const showModal = useCallback(() => {
    dispatch(showUsageLimitModal())
  }, [dispatch])

  return {
    showUsageLimitModal: showModal
  }
}
