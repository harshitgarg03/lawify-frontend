import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@redux/store'
import { clearSelectedDocuments } from '@redux/slices/scanSlice'
import { useEffect, useState } from 'react'
import ScanSheet from '@components/Analysis/ScanSheet'
import { useVaultFiles } from '@api/vault'
import type { VaultFile } from '@api/vault'

const ScanSheetPage = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const { id: userId } = useSelector((state: RootState) => state.user)
  const selectedDocumentIds = useSelector((state: RootState) => state.scan.selectedDocumentIds)
  const [localSelectedDocs, setLocalSelectedDocs] = useState<string[]>([])
  const { data: vaultFiles } = useVaultFiles(userId)
  const conversationId = router.query.id ? parseInt(router.query.id as string) : 0

  useEffect(() => {
    if (conversationId === 0) {
      setLocalSelectedDocs(selectedDocumentIds)
      dispatch(clearSelectedDocuments())
    }
  }, [])

  const getSelectedFiles = (): VaultFile[] => {
    if (!vaultFiles) return []
    return vaultFiles.filter((file) => localSelectedDocs.includes(file.id.toString()))
  }

  return (
    <Layout>
      <div className="p-8 h-full">
        <ScanSheet selectedFiles={getSelectedFiles()} onBack={() => router.push('/scan')} />
      </div>
    </Layout>
  )
}

export default ScanSheetPage
