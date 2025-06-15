import { ReactNode } from 'react'
import { useAuthSync } from '@hooks/useAuthSync'
import { useConversations } from '@api/conversations'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useCaseTemplates } from '@api/case'
import { useVaultFiles } from '@api/vault'
import { useScanSheets } from '@api/scan'
import { useUserCalls } from '@api/scribe'
import { useUserCnrQueueStatus } from '@api/caseSearch'
import { useUserMobileNumbers } from '@api/mobileNumbers'

interface ApplicationProviderProps {
  children: ReactNode
}

const ApplicationProvider = ({ children }: ApplicationProviderProps) => {
  const { id, accessToken } = useSelector((state: RootState) => state.user)

  useAuthSync()
  useConversations(id, accessToken || undefined)
  useCaseTemplates()
  useVaultFiles(id, accessToken || undefined)
  useScanSheets(id, accessToken || undefined)
  useUserCalls(id, accessToken || undefined)
  useUserMobileNumbers(id, accessToken || undefined)
  useUserCnrQueueStatus(id?.toString() || '')
  return <>{children}</>
}

export default ApplicationProvider
