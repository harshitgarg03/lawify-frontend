import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useVaultFiles } from '@api/vault'
import EmptyLoader from '@components/Loader/EmptyLoader'
import DocumentAnalysis from '@components/Analysis/DocumentAnalysis'
import type { VaultFile } from '@api/vault'

const ScanPage = () => {
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: vaultFiles, isLoading } = useVaultFiles(userId)
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set())
  const [isAnalysisMode, setIsAnalysisMode] = useState(false)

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
    setSelectedDocuments(newSelected)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked && vaultFiles) {
      setSelectedDocuments(new Set(vaultFiles.map((doc) => doc.id.toString())))
    } else {
      setSelectedDocuments(new Set())
    }
  }

  const isAllSelected =
    vaultFiles && vaultFiles.length > 0 && selectedDocuments.size === vaultFiles.length

  const handleStartScan = () => {
    setIsAnalysisMode(true)
  }

  const getSelectedFiles = (): VaultFile[] => {
    if (!vaultFiles) return []
    return vaultFiles.filter((file) => selectedDocuments.has(file.id.toString()))
  }

  if (isAnalysisMode) {
    return (
      <Layout>
        <div className="p-8 h-full">
          <DocumentAnalysis
            selectedFiles={getSelectedFiles()}
            onBack={() => setIsAnalysisMode(false)}
          />
        </div>
      </Layout>
    )
  }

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
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-border_color-primary">
                    <th className="text-left py-4 px-6 font-semibold text-text_color-primary w-16">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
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
                        <input
                          type="checkbox"
                          checked={selectedDocuments.has(file.id.toString())}
                          onChange={() => handleCheckboxChange(file.id)}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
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
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
