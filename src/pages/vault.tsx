import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { FaTrash, FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import UploadSection from '@components/Upload/UploadSection'

interface Document {
  id: string
  name: string
  tags: string[]
}

// Mock data - replace with actual API call later
const mockDocuments: Document[] = [
  {
    id: '1',
    name: 'Project Proposal.pdf',
    tags: ['proposal', 'client']
  },
  {
    id: '2',
    name: 'Meeting Notes.docx',
    tags: ['meeting', 'internal']
  }
]

const VaultPage = () => {
  const [documents] = useState<Document[]>(mockDocuments)

  const handleViewFile = (id: string) => {
    console.log(`Viewing file ${id}`)
    // Implement file viewing logic
  }

  const handleDeleteFile = (id: string) => {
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
                  {documents.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b border-border_color-primary transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="text-text_color-primary">{doc.name}</span>
                          <div className="flex gap-2 mt-1">
                            {doc.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex justify-end gap-2">
                          <IconButton
                            icon={<FaArrowUpRightFromSquare />}
                            onClick={() => handleViewFile(doc.id)}
                            size={5}
                          />
                          <IconButton
                            icon={<FaTrash />}
                            onClick={() => handleDeleteFile(doc.id)}
                            size={5}
                            overrideStyle="hover:text-red-600"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
