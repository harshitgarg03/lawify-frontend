import { ReactNode } from 'react'
import { useAuthSync } from '@hooks/useAuthSync'
import EmptyLoader from './Loader/EmptyLoader'

interface AppAuthWrapperProps {
  children: ReactNode
}

const AppAuthWrapper = ({ children }: AppAuthWrapperProps) => {
  const { isAuthLoaded } = useAuthSync()

  if (!isAuthLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <EmptyLoader text="Loading..." />
      </div>
    )
  }

  return <>{children}</>
}

export default AppAuthWrapper
