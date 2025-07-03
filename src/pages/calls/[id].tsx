import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import { useCallDetails } from '@api/scribe'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { FaArrowLeft } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import { TRANSCRIPTION_PAGE_ROUTE } from '@constants/pages.constants'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

const CallDetailsPage = () => {
  const router = useRouter()
  const { id: callId } = router.query
  const { accessToken } = useSelector((state: RootState) => state.user)
  const { data: callDetails, isLoading } = useCallDetails(
    callId as string,
    accessToken || undefined
  )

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
          <div className="flex items-center gap-4 mb-6">
            <IconButton icon={<FaArrowLeft />} onClick={handleBack} size={5} />
            <h2 className="text-2xl font-semibold">{callDetails.meeting_name}</h2>
          </div>

          {/* Content sections */}
          <div className="space-y-8">
            {/* Notes Section */}
            <div className="rounded-lg border border-border_color-primary overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                <h3 className="font-semibold text-lg">Call Notes</h3>
              </div>
              <div className="p-6">
                <MarkdownRenderer markdownContent={callDetails.meeting_notes} />
              </div>
            </div>

            {/* Cross Questions Section */}
            {callDetails.cross_questions && callDetails.cross_questions.length > 0 && (
              <div className="rounded-lg border border-border_color-primary overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                  <h3 className="font-semibold text-lg">Cross Questions</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {callDetails.cross_questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="border border-gray-200 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-indigo-50"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-2">{question.question}</h4>
                            {question.answer ? (
                              <div className="bg-white rounded-md p-3 border border-gray-100">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-green-700">Answer</span>
                                </div>
                                <p className="text-gray-700">{question.answer}</p>
                              </div>
                            ) : (
                              <div className="bg-gray-50 rounded-md p-3 border border-gray-100">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-amber-700">
                                    Pending Response
                                  </span>
                                </div>
                                <p className="text-gray-500 italic">
                                  This question has not been answered yet.
                                </p>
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
            <div className="rounded-lg border border-border_color-primary overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                <h3 className="font-semibold text-lg">Transcription</h3>
              </div>
              <div className="p-6">
                <MarkdownRenderer markdownContent={callDetails.meeting_transcription} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CallDetailsPage 