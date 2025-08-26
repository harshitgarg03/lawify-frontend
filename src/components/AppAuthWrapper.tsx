import { ReactNode } from 'react'
import EmptyLoader from './Loader/EmptyLoader'

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  return (
    <div className="flex h-screen items-center justify-center">
      <EmptyLoader text="Loading..." />
    </div>
  )

  return <>{children}</>
}

export default ApplicationProvider
