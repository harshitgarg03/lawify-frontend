import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@redux/store'
import { clearSelectedDocuments } from '@redux/slices/scanSlice'
import { useEffect, useState } from 'react'
import ScanSheet from '@components/Analysis/ScanSheet'
import { useVaultFiles } from '@api/vault'
import { useConversationDocuments } from '@api/scan'
import type { VaultFile } from '@api/vault'

const ScanSheetPage = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const { data: vaultFiles } = useVaultFiles(userId, accessToken || undefined)
  const scanSheetId = router.query.id ? parseInt(router.query.id as string) : 0
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<VaultFile[]>([])

  const reduxDocIds = useSelector((state: RootState) => state.scan.selectedDocumentIds)
  const { data: conversationDocuments } = useConversationDocuments(
    scanSheetId,
    accessToken || undefined
  )

  useEffect(() => {
    if (reduxDocIds) {
      setSelectedDocumentIds(reduxDocIds)
      dispatch(clearSelectedDocuments())
    }
  }, [])

  useEffect(() => {
    if (conversationDocuments) {
      setSelectedDocumentIds(conversationDocuments.map((id) => id.toString()))
    }
  }, [conversationDocuments])

  useEffect(() => {
    console.log('document ids', selectedDocumentIds)
    const selectedFiles = vaultFiles?.filter((file) =>
      selectedDocumentIds.includes(file.id.toString())
    )
    setSelectedFiles(selectedFiles || [])
  }, [vaultFiles, selectedDocumentIds])

  return (
    <Layout>
      <div className="p-8 h-full">
        <ScanSheet selectedFiles={selectedFiles} onBack={() => router.push('/scan')} />
      </div>
    </Layout>
  )
}

export default ScanSheetPage
