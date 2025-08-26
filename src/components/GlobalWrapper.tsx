import { ReactNode } from 'react'
interface AppAuthWrapperProps {
  children: ReactNode
}

const AppAuthWrapper = ({ children }: AppAuthWrapperProps) => {
  return <>{children}</>
}

export default AppAuthWrapper
