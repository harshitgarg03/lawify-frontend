import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import { useCallDetails } from '@api/scribe'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import ChatBubble from '@components/Chat/ChatBubble'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { FaArrowLeft } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import { TRANSCRIPTION_PAGE_ROUTE } from '@constants/pages.constants'
import { parseTimestamps, removeTimestamps } from '@helpers/call'

const CallDetailsPage = () => {
  const router = useRouter()
  const { id: callId } = router.query
  const { data: callDetails, isLoading } = useCallDetails(callId as string)

  const handleBack = () => {
    router.push(TRANSCRIPTION_PAGE_ROUTE)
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
          {/* Header with back button */}
          <div className="flex items-center gap-4 mb-8">
            <IconButton icon={<FaArrowLeft />} onClick={handleBack} size={5} />
            <h1 className="text-2xl font-semibold text-gray-900">{callDetails.meeting_name}</h1>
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
            {callDetails.cross_questions && callDetails.cross_questions.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Evidence Gathering</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {callDetails.cross_questions.map((question, index) => (
                      <div key={question.id}>
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 text-sm font-medium text-gray-500 mt-1">
                            {index + 1}.
                          </span>
                          <div className="flex-1">
                            <p className="text-gray-900 font-medium mb-3">{question.question}</p>
                            {question.answer ? (
                              <div className="bg-gray-50 rounded-md p-3 border border-gray-100">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-gray-700">Answer</span>
                                </div>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                  {question.answer}
                                </p>
                              </div>
                            ) : (
                              <div className="bg-amber-50 rounded-md p-3 border border-amber-100">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-amber-700">
                                    Pending Response
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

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
