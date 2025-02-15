import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { FaArrowUpRightFromSquare } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'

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

const ScanPage = () => {
  const [documents] = useState<Document[]>(mockDocuments)
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set())

  const handleViewFile = (id: string) => {
    console.log(`Viewing file ${id}`)
    // Implement file viewing logic
  }

  const handleCheckboxChange = (id: string) => {
    const newSelected = new Set(selectedDocuments)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedDocuments(newSelected)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedDocuments(new Set(documents.map((doc) => doc.id)))
    } else {
      setSelectedDocuments(new Set())
    }
  }

  const isAllSelected = documents.length > 0 && selectedDocuments.size === documents.length

  const handleStartScan = () => {
    console.log('Starting scan with documents:', Array.from(selectedDocuments))
    // Implement scan start logic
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
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    className="border-b border-border_color-primary transition-colors"
                  >
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedDocuments.has(doc.id)}
                        onChange={() => handleCheckboxChange(doc.id)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fixed bottom right button with selection count */}
        <div className="fixed bottom-8 right-8 flex items-center gap-4">
          <div className="bg-gray-100 px-4 py-2 rounded-lg">
            <span className="font-medium">{selectedDocuments.size}</span> documents selected
          </div>
          <Button
            text="Start Scan"
            bg="black"
            onClick={handleStartScan}
            disabled={selectedDocuments.size === 0}
            overrideStyle="min-w-[120px]"
          />
        </div>
      </div>
    </Layout>
  )
}

export default ScanPage
