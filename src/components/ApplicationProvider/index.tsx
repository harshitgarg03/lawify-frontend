import { ReactNode } from 'react'
import { useAuthSync } from '@hooks/useAuthSync'
import { useConversations } from '@api/conversations'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useCaseTemplates } from '@api/case'
import { useVaultFiles } from '@api/vault'
import { useScanSheets } from '@api/scan'
import { useUserMeetings } from '@api/scribe'

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  const { id } = useSelector((state: RootState) => state.user)

  useAuthSync()
  useConversations(id)
  useCaseTemplates()
  useVaultFiles(id)
  useScanSheets(id)
  useUserMeetings(id)
  return <>{children}</>
}

export default ApplicationProvider
