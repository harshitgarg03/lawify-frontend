import { ReactNode } from 'react'

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  return <>{children}</>
}

export default ApplicationProvider
