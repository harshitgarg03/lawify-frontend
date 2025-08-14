import { useState, useEffect } from 'react'
import { FaXmark } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'
import type { VaultFile } from '@api/vault'
import { processDocuments, useScanSheetDetails, useScanSheets } from '@api/scan'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUsageStats, checkFeatureAccess } from '@api/usage'
import { useUsageLimitModal } from '@hooks/useUsageLimitModal'
import { createErrorToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import { useRouter } from 'next/router'
import { processScanSheetResponses } from '@helpers/scansheet'
import type { Question } from '@helpers/scansheet'

interface ScanSheetProps {
  selectedFiles: VaultFile[]
  onBack: () => void
}

const ScanSheet = ({ selectedFiles, onBack }: ScanSheetProps) => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { addToast } = useToast()
  const [questions, setQuestions] = useState<Question[]>([])
  const [newQuestion, setNewQuestion] = useState('')
  const [scansheetId, setScansheetId] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()
  const scanSheetId = router.query.id ? parseInt(router.query.id as string) : 0
  const { data: scanSheetDetails } = useScanSheetDetails(scanSheetId)
  const { refetch: refetchScanSheets } = useScanSheets(clerkUserId)
  const { usage } = useUsageStats(clerkUserId)
  const { showUsageLimitModal } = useUsageLimitModal()

  useEffect(() => {
    if (scanSheetDetails && Array.isArray(scanSheetDetails)) {
      const processedQuestions = processScanSheetResponses(scanSheetDetails)
      setQuestions(processedQuestions)
      setScansheetId(scanSheetId)
    }
  }, [scanSheetDetails, scanSheetId])

  const handleAddQuestion = async () => {
    if (newQuestion.trim()) {
      // Check if user has access to process questions
      if (usage && !checkFeatureAccess(usage)) {
        showUsageLimitModal()
        return
      }

      setIsProcessing(true)
      const questionId = Date.now().toString()

      try {
        const response = await processDocuments({
          conversation_id: scansheetId,
          document_ids: selectedFiles.map((file) => file.id),
          question: newQuestion.trim()
        })

        if (scansheetId === 0) {
          setScansheetId(response.conversation_id)
          refetchScanSheets()
          router.push(`/scansheet/${response.conversation_id}`)
        }

        setQuestions([
          ...questions,
          {
            id: questionId,
            text: newQuestion.trim(),
            answers: response.responses
          }
        ])
        setNewQuestion('')
      } catch (error) {
        createErrorToast(addToast, 'Failed to process question. Please try again.')
        console.error('Error processing question:', error)
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const handleRemoveQuestion = (questionId: string) => {
    setQuestions(questions.filter((q) => q.id !== questionId))
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-none">
        <div>
          <h2 className="text-2xl font-semibold mb-1">Document Analysis</h2>
          <div className="text-text_color-secondary">
            Add questions to analyze across your selected documents
          </div>
        </div>
        <Button text="Back to Selection" onClick={onBack} bg="white" />
      </div>

      {/* Question Input */}
      <div className="flex gap-4 mb-8 flex-none">
        <div className="w-[600px]">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Type your question here..."
            className="w-full px-4 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newQuestion.trim() && !isProcessing) {
                handleAddQuestion()
              }
            }}
          />
        </div>
        <Button
          text={isProcessing ? 'Processing...' : 'Add Question'}
          onClick={handleAddQuestion}
          bg="black"
          disabled={!newQuestion.trim() || isProcessing}
        />
      </div>

      {/* Analysis Table */}
      <div className="flex-1 overflow-auto scrollbar-hide border border-border_color-primary rounded-lg">
        <table className="min-w-full">
          <thead className="bg-gray-50 sticky top-0">
            <tr className="border-b border-border_color-primary">
              <th className="text-left py-4 px-6 font-semibold text-text_color-primary min-w-[300px]">
                Document Name
              </th>
              {questions.map((question) => (
                <th
                  key={question.id}
                  className="text-left py-4 px-6 font-semibold text-text_color-primary min-w-[300px] border-l border-border_color-primary relative group"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex-1">{question.text}</span>
                    <IconButton
                      icon={<FaXmark />}
                      onClick={() => handleRemoveQuestion(question.id)}
                      size={4}
                      overrideStyle="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {selectedFiles.map((file) => (
              <tr key={file.id} className="border-b border-border_color-primary">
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
                {questions.map((question) => (
                  <td key={question.id} className="py-4 px-6 border-l border-border_color-primary">
                    {question.answers ? (
                      <div className="text-sm text-text_color-primary">
                        <MarkdownRenderer
                          markdownContent={
                            question.answers.find((a) => a.id === file.id)?.answer ??
                            'No answer available'
                          }
                        />
                      </div>
                    ) : (
                      <div className="animate-pulse bg-gray-100 h-4 rounded w-3/4"></div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ScanSheet
