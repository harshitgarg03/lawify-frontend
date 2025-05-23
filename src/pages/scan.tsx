import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@redux/store'
import { useVaultFiles } from '@api/vault'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { useRouter } from 'next/router'
import { setSelectedDocuments } from '@redux/slices/scanSlice'
import { DataTable, Column } from '@components/Table'

const ScanPage = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const { data: vaultFiles, isLoading } = useVaultFiles(userId, accessToken || undefined)
  const [selectedDocuments, setLocalSelectedDocuments] = useState<Set<string>>(new Set())

  const handleViewFile = (fileUrl: string) => {
    window.open(fileUrl, '_blank')
  }

  const handleCheckboxChange = (id: number) => {
    const newSelected = new Set(selectedDocuments)
    if (newSelected.has(id.toString())) {
      newSelected.delete(id.toString())
    } else {
      newSelected.add(id.toString())
    }
    setLocalSelectedDocuments(newSelected)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked && vaultFiles) {
      setLocalSelectedDocuments(new Set(vaultFiles.map((doc) => doc.id.toString())))
    } else {
      setLocalSelectedDocuments(new Set())
    }
  }

  const isAllSelected =
    vaultFiles && vaultFiles.length > 0 && selectedDocuments.size === vaultFiles.length

  const handleStartScan = () => {
    dispatch(setSelectedDocuments(Array.from(selectedDocuments)))
    router.push('/scansheet/0')
  }

  // Define table columns
  const columns: Column[] = [
    {
      key: 'selection',
      header: () => (
        <input
          type="checkbox"
          checked={isAllSelected}
          onChange={(e) => handleSelectAll(e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      ),
      maxWidth: '80px',
      render: (item) => (
        <input
          type="checkbox"
          checked={selectedDocuments.has(item.id.toString())}
          onChange={() => handleCheckboxChange(item.id)}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      )
    },
    {
      key: 'file_name',
      header: 'Name',
      maxWidth: '300px',
      render: (item) => <span className="text-text_color-primary">{item.file_name}</span>
    },
    {
      key: 'tags',
      header: 'Tags',
      maxWidth: '300px',
      render: (item) => (
        <div className="flex flex-wrap gap-2">
          {item.tags.map((tagGroup: string) =>
            tagGroup.split(',').map((tag: string) => (
              <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                {tag.trim()}
              </span>
            ))
          )}
        </div>
      )
    },
    {
      key: 'view_action',
      header: 'View',
      maxWidth: '80px',
      render: (item) => (
        <IconButton
          icon={<FaArrowUpRightFromSquare />}
          onClick={() => handleViewFile(item.file_url)}
          size={5}
        />
      )
    }
  ]

  return (
    <Layout>
      <div className="p-8 h-full relative">
        <div className="px-8">
          <h2 className="text-2xl font-semibold mb-1">Select Documents to Scan</h2>
          <div className="text-text_color-secondary mb-8">
            Choose the documents you want to scan and process.
          </div>
          <div className="rounded-lg shadow overflow-hidden border border-border_color-primary">
            {isLoading || !vaultFiles || vaultFiles.length === 0 ? (
              <div className="flex flex-col h-[300px] items-center justify-center">
                <EmptyLoader size={50} text="No documents yet" />
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={vaultFiles}
                keyExtractor={(item) => item.id.toString()}
                noDataMessage="No documents found."
                paginated={true}
                defaultItemsPerPage={10}
                paginationClassName="mt-4"
              />
            )}
          </div>
        </div>

        {/* Fixed bottom right button with selection count */}
        <div className="fixed bottom-8 right-8 flex items-center gap-4">
          <div className="bg-gray-100 px-4 py-2 rounded-lg">
            <span className="font-medium">{selectedDocuments.size}</span>{' '}
            {selectedDocuments.size === 1 ? 'file' : 'files'} selected
          </div>
          <Button
            text="Start Scan"
            onClick={handleStartScan}
            bg="black"
            disabled={selectedDocuments.size === 0}
          />
        </div>
      </div>
    </Layout>
  )
}

export default ScanPage
