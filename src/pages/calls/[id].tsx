import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import { useCallDetails } from '@api/scribe'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import ChatBubble from '@components/Chat/ChatBubble'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { FaArrowLeft } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import AddCrossQuestionButton from '@components/Button/AddCrossQuestionButton'
import EditableQuestion from '@components/Question/EditableQuestion'
import { TRANSCRIPTION_PAGE_ROUTE } from '@constants/pages.constants'
import { parseTimestamps, removeTimestamps } from '@helpers/call'

const CallDetailsPage = () => {
  const router = useRouter()
  const { id: callId } = router.query
  const { data: callDetails, isLoading } = useCallDetails(callId as string)

  const handleBack = () => {
    router.push(TRANSCRIPTION_PAGE_ROUTE)
  }

  const handleStartWorkflow = () => {
    if (!callDetails?.meeting_id) {
      console.error('Meeting ID not available')
      return
    }

    router.push({
      pathname: '/workflows',
      query: { meetingId: callDetails.meeting_id }
    })
  }

  if (isLoading || !callDetails) {
    return (
      <Layout>
        <div className="flex flex-col h-[300px] items-center justify-center">
          <EmptyLoader size={50} text="Loading call details..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-8 h-full relative">
        <div className="px-8">
          {/* Header with back button and Start Workflow button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <IconButton icon={<FaArrowLeft />} onClick={handleBack} size={5} />
              <h1 className="text-2xl font-semibold text-gray-900">{callDetails.meeting_name}</h1>
            </div>
            <button
              onClick={handleStartWorkflow}
              className="px-6 py-2 bg-white text-black font-medium border border-black rounded-full hover:bg-gray-50 transition-colors duration-200 shadow-sm"
            >
              Start Workflow
            </button>
          </div>

          {/* Content sections */}
          <div className="space-y-8">
            {/* Notes Section */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Call Notes</h2>
              </div>
              <div className="p-6">
                <MarkdownRenderer markdownContent={parseTimestamps(callDetails.meeting_notes)} />
              </div>
            </div>

            {/* Evidence Gathering Section */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Evidence Gathering</h2>
                  <AddCrossQuestionButton meetingId={callDetails.meeting_id} />
                </div>
              </div>
              {callDetails.cross_questions && callDetails.cross_questions.length > 0 ? (
                <div className="p-6">
                  <div className="space-y-4">
                    {callDetails.cross_questions.map((question, index) => (
                      <EditableQuestion
                        key={question.id}
                        question={question}
                        index={index}
                        meetingId={callDetails.meeting_id}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <p className="text-gray-500 text-center py-8">
                    No cross questions yet. Click &quot;Add Question&quot; to create your first
                    evidence gathering question.
                  </p>
                </div>
              )}
            </div>

            {/* Transcription Section */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Transcription</h2>
              </div>
              <div className="p-6 bg-gray-50 max-h-96 overflow-y-auto">
                <div className="space-y-2">
                  {removeTimestamps(callDetails.meeting_transcription)
                    .split('\n')
                    .filter((line) => line.trim().length > 0)
                    .map((message, index) => (
                      <ChatBubble key={index} message={message.trim()} />
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CallDetailsPage
