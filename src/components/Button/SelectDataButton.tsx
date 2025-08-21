import { FaPlus, FaX, FaHeadphones, FaCircleCheck } from 'react-icons/fa6'
import { useState, useEffect } from 'react'
import IconButton from './IconButton'
import { useUserCalls } from '@api/scribe'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { UserCall } from '@api/scribe'
import EmptyLoader from '@components/Loader/EmptyLoader'

interface SelectDataButtonProps {
  onDataSelect?: (data: UserCall) => void
  preSelectedData?: UserCall | null
}

// Helper function to format date (can be used when API provides dates)
const formatTranscriptionDate = (dateString?: string) => {
  if (!dateString) return 'Recent transcription'

  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  } catch {
    return 'Recent transcription'
  }
}

const SelectDataButton = ({ onDataSelect, preSelectedData }: SelectDataButtonProps) => {
  const [showDataList, setShowDataList] = useState(false)
  const [selectedData, setSelectedData] = useState<UserCall | null>(preSelectedData || null)
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { data: userCalls, isLoading } = useUserCalls(clerkUserId)

  // Update selected data when preSelectedData changes
  useEffect(() => {
    if (preSelectedData) {
      setSelectedData(preSelectedData)
    }
  }, [preSelectedData])

  const handleButtonClick = () => {
    setShowDataList(!showDataList)
  }

  const handleDataSelect = (call: UserCall) => {
    setSelectedData(call)
    setShowDataList(false)
    if (onDataSelect) {
      onDataSelect(call)
    }
  }

  return (
    <>
      {showDataList && (
        <div className="absolute bottom-full mb-2 left-0 w-full max-h-[300px] rounded-2xl bg-bg_color-messagebox backdrop-blur-md border border-border_color-messagebox shadow-lg overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex flex-row justify-between items-center px-4 py-3 border-b border-border_color-primary">
              <div className="text-text_color-primary font-semibold">Select Transcription</div>
              <IconButton icon={<FaX />} onClick={handleButtonClick} size={4} />
            </div>
            {/* Header End */}

            {/* Transcription List */}
            <div className="flex flex-col overflow-y-auto max-h-[240px] p-2">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <EmptyLoader size={30} text="Loading transcriptions..." />
                </div>
              ) : !userCalls || userCalls.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-text_color-secondary text-sm">
                  <div className="text-center">
                    <FaHeadphones className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No transcriptions available</p>
                    <p className="text-xs mt-1">Record a call to get started</p>
                  </div>
                </div>
              ) : (
                userCalls.map((call) => (
                  <button
                    key={call.meeting_id}
                    className="w-full text-left px-2 py-2 hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm transition-colors"
                    onClick={() => handleDataSelect(call)}
                    aria-label={`Transcription: ${call.meeting_name}`}
                  >
                    <div className="flex flex-row items-center">
                      {/* Col 1 - Icon */}
                      <div className="mr-4 h-full">
                        <FaHeadphones className="w-6 h-6 text-text_color-tertiary" />
                      </div>

                      {/* Col 2 - Transcription Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col w-full">
                          <div className="text-text_color-primary font-medium truncate">
                            {call.meeting_name}
                          </div>
                          <div className="text-text_color-secondary text-xs mt-0.5">
                            {formatTranscriptionDate(undefined)}
                          </div>
                        </div>
                      </div>

                      {/* Col 3 - Selected Indicator */}
                      <div className="px-2 w-6 h-6 mr-2">
                        {selectedData?.meeting_id === call.meeting_id && (
                          <FaCircleCheck className="text-text_color-primary w-5 h-5" />
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
            {/* Transcription List End */}
          </div>
        </div>
      )}

      {/* Button */}
      {/* Show the Selected Data */}
      {selectedData && (
        <div
          className="p-2 text-text_color-secondary text-sm rounded-md hover:cursor-pointer hover:bg-bg_color-hover"
          onClick={handleButtonClick}
        >
          {selectedData.meeting_name}
        </div>
      )}

      {/* Show the Select Data Button */}
      {!selectedData && <IconButton icon={<FaPlus />} onClick={handleButtonClick} size={4} />}
    </>
  )
}

export default SelectDataButton
