import Layout from '@components/Layout/Layout'
import { FaTrash, FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import UploadSection from '@components/Upload/UploadSection'
import { useVaultFiles } from '@api/vault'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { DataTable, Column } from '@components/Table'

const VaultPage = () => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { data: vaultFiles, isLoading } = useVaultFiles(clerkUserId)

  const handleViewFile = (fileUrl: string) => {
    window.open(fileUrl, '_blank')
  }

  const handleDeleteFile = (id: number) => {
    console.log(`Deleting file ${id}`)
    // Implement file deletion logic
  }

  // Define table columns
  const columns: Column[] = [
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
    },
    {
      key: 'delete_action',
      header: 'Delete',
      maxWidth: '80px',
      render: (item) => (
        <IconButton
          icon={<FaTrash />}
          onClick={() => handleDeleteFile(item.id)}
          size={5}
          overrideStyle="hover:text-red-600"
        />
      )
    }
  ]

  return (
    <Layout>
      <div className="p-8 h-full">
        <div className="grid grid-cols-10 gap-6">
          {/* Documents Table Section (70%) */}
          <div className="col-span-6 pl-8 pr-4">
            <h2 className="text-2xl font-semibold mb-1">Your Documents</h2>
            <div className="text-text_color-secondary mb-8">
              Upload, store and manage all your legal documents in one place.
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

          {/* Right Section (30%) */}
          <div className="col-span-4 pl-4 pr-8">
            <UploadSection />
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default VaultPage
