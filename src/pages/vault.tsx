import Layout from '@components/Layout/Layout'
import { FaTrash, FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import UploadSection from '@components/Upload/UploadSection'
import { useVaultFiles } from '@api/vault'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import EmptyLoader from '@components/Loader/EmptyLoader'

const VaultPage = () => {
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: vaultFiles, isLoading } = useVaultFiles(userId)

  const handleViewFile = (fileUrl: string) => {
    window.open(fileUrl, '_blank')
  }

  const handleDeleteFile = (id: number) => {
    console.log(`Deleting file ${id}`)
    // Implement file deletion logic
  }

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
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-border_color-primary">
                      <th className="text-left py-4 px-6 font-semibold text-text_color-primary">
                        Name
                      </th>
                      <th className="text-right py-4 px-6 font-semibold text-text_color-primary">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vaultFiles.map((file) => (
                      <tr
                        key={file.id}
                        className="border-b border-border_color-primary transition-colors"
                      >
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="text-text_color-primary">{file.file_name}</span>
                            <div className="flex gap-2 mt-1">
                              {file.tags.map((tagGroup) =>
                                tagGroup.split(',').map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                                  >
                                    {tag.trim()}
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex justify-end gap-2">
                            <IconButton
                              icon={<FaArrowUpRightFromSquare />}
                              onClick={() => handleViewFile(file.file_url)}
                              size={5}
                            />
                            <IconButton
                              icon={<FaTrash />}
                              onClick={() => handleDeleteFile(file.id)}
                              size={5}
                              overrideStyle="hover:text-red-600"
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
