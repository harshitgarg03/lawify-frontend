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
            {/* Transcription Section */}
            <div className="rounded-lg border border-border_color-primary overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                <h3 className="font-semibold text-lg">Transcription</h3>
              </div>
              <div className="p-6">
                <MarkdownRenderer markdownContent={callDetails.meeting_transcription} />
              </div>
            </div>

            {/* Notes Section */}
            <div className="rounded-lg border border-border_color-primary overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                <h3 className="font-semibold text-lg">Call Notes</h3>
              </div>
              <div className="p-6">
                <MarkdownRenderer markdownContent={callDetails.meeting_notes} />
              </div>
            </div>

            {/* Audio Section */}
            {callDetails.azure_blob_url && (
              <div className="rounded-lg border border-border_color-primary overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-border_color-primary">
                  <h3 className="font-semibold text-lg">Audio Recording</h3>
                </div>
                <div className="p-6">
                  <audio controls className="w-full">
                    <source src={callDetails.azure_blob_url} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CallDetailsPage
