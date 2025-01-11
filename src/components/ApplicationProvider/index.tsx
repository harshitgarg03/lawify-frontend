import { ReactNode } from 'react'
import { useAuthSync } from '@hooks/useAuthSync'
import { useConversations } from '@api/conversations'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  const { id } = useSelector((state: RootState) => state.user)

  useAuthSync()
  useConversations(id)
  return <>{children}</>
}

export default ApplicationProvider
