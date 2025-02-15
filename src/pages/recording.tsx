import Layout from '@components/Layout/Layout'
import { useEffect, useState, useRef } from 'react'
import Lottie from 'lottie-react'
import recordingAnimation from '@animations/voice_assistant.json' // You'll need to add this animation file
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import { TRANSCRIPTION_PAGE_ROUTE } from '@constants/pages.constants'
import { v4 as uuidv4 } from 'uuid'
import { uploadFile } from '@api/upload'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import LoadingOverlay from '@components/Loader/LoadingOverlay'
import { FaPause, FaPlay, FaStop } from 'react-icons/fa'
import { BiMicrophone } from 'react-icons/bi'
import { MdTimer } from 'react-icons/md'
import { createMeetingNotesConversation } from '@api/scribe'

const RecordingPage = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()
  const { addToast } = useToast()
  const [meetingId] = useState(() => uuidv4()) // Generate meeting ID once when component mounts
  const { id: userId } = useSelector((state: RootState) => state.user)
  const [isUploading, setIsUploading] = useState(false)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const checkAudioPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      setupRecording(stream)
    } catch (err) {
      createErrorToast(
        addToast,
        'Please enable microphone access in your browser settings to start recording.',
        {
          title: 'Microphone Access Required',
          autoClose: false
        }
      )
      router.push(TRANSCRIPTION_PAGE_ROUTE)
    }
  }

  const setupRecording = (stream: MediaStream) => {
    const mediaRecorder = new MediaRecorder(stream)
    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data)
      }
    }

    mediaRecorder.onstart = () => {
      setIsRecording(true)
      startTimer()
    }

    // Start recording immediately after setup
    mediaRecorder.start()
  }

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const handlePauseResume = () => {
    if (!mediaRecorderRef.current) return

    if (isPaused) {
      mediaRecorderRef.current.resume()
      startTimer()
    } else {
      mediaRecorderRef.current.pause()
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
    setIsPaused(!isPaused)
  }

  const handleEndCall = () => {
    if (!mediaRecorderRef.current) return

    mediaRecorderRef.current.stop()
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    // Create and upload the audio file
    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const today = new Date().toISOString().split('T')[0]
      const customFileName = `${userId}/${today}/${meetingId}/audio.webm`
      const audioFile = new File([audioBlob], customFileName, { type: 'audio/webm' })

      try {
        setIsUploading(true)
        const fileUrl = await uploadFile(audioFile, customFileName)
        console.log('File uploaded successfully:', fileUrl)

        // Call the meeting notes endpoint
        const meetingNotesResponse = await createMeetingNotesConversation({
          sender_id: userId,
          meeting_id: meetingId,
          audio_format: 'webm',
          date: today
        })

        console.log('Meeting notes conversation created:', meetingNotesResponse)
        router.push(TRANSCRIPTION_PAGE_ROUTE)
      } catch (error) {
        console.error('Error processing recording:', error)
        createErrorToast(addToast, 'Failed to process recording. Please try again.', {
          title: 'Processing Error'
        })
      } finally {
        setIsUploading(false)
      }
    }
  }

  useEffect(() => {
    checkAudioPermissions()

    return () => {
      // Cleanup
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop()
      }
    }
  }, [])

  return (
    <Layout>
      {isUploading && <LoadingOverlay text="Uploading your recording..." isTransparent={true} />}
      <div className="relative flex flex-col items-center justify-between min-h-screen ">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-blue-100 rounded-full opacity-20" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-green-100 rounded-full opacity-20" />
          <div className="absolute top-1/3 right-20 w-24 h-24 bg-yellow-100 rounded-full opacity-20" />
        </div>

        <div className="flex flex-col items-center w-full max-w-3xl relative z-10 py-8">
          {/* Header Section */}
          <h1 className="text-2xl font-bold mb-4 text-center">Voice Recording Session</h1>
          <p className="text-gray-600 mb-8 text-center max-w-lg">
            Start speaking whenever you&apos;re ready. We&apos;ll transcribe your conversation and
            help you analyze it.
          </p>

          {/* Animation and Timer Section */}
          <div className="w-64 h-64 mb-4">
            <Lottie animationData={recordingAnimation} loop={true} autoplay={true} />
          </div>

          {/* Recording Status */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className={`w-3 h-3 rounded-full ${
                isRecording && !isPaused ? 'bg-red-500 animate-pulse' : 'bg-gray-300'
              }`}
            />
            <span className="text-sm font-medium">
              {(() => {
                if (!isRecording) return 'Starting Recording...'
                if (isPaused) return 'Recording Paused'
                return 'Recording in Progress'
              })()}
            </span>
          </div>

          <div className="text-4xl font-bold mb-4">{formatTime(recordingTime)}</div>

          {/* Recording Tips */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8 w-full max-w-xl">
            <h3 className="font-semibold mb-3 text-blue-800">Tips for Better Recording:</h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li>• Speak clearly and at a normal pace</li>
              <li>• Keep background noise to a minimum</li>
              <li>• Stay within 2 feet of your microphone</li>
              <li>• Take breaks using the pause button if needed</li>
            </ul>
          </div>

          {/* Privacy Notice */}
          <div className="text-center text-sm text-gray-500">
            <p className="mb-2">🔒 Your recording is processed securely and confidentially</p>
            <p>All data is encrypted and stored according to industry standards</p>
          </div>
        </div>

        {/* Control Panel */}
        <div className="fixed bottom-6 z-40">
          <div className="relative">
            {/* Main control panel */}
            <div className="bg-white border border-gray-200 rounded-full shadow-lg backdrop-blur-sm">
              <div className="px-6 py-3 flex items-center gap-8">
                {/* Recording info - now in a single line */}
                <div className="flex items-center gap-4">
                  {/* Status with mic */}
                  <div className="flex items-center gap-2">
                    <BiMicrophone className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700 min-w-[80px]">
                      {(() => {
                        if (!isRecording) return 'Ready'
                        if (isPaused) return 'Paused'
                        return 'Recording'
                      })()}
                    </span>
                  </div>

                  {/* Separator dot */}
                  <div className="w-1 h-1 bg-gray-300 rounded-full" />

                  {/* Timer */}
                  <div className="flex items-center gap-2">
                    <MdTimer className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">
                      {formatTime(recordingTime)}
                    </span>
                  </div>

                  {/* Recording indicator */}
                  <div
                    className={`h-2 w-2 rounded-full ${
                      isRecording && !isPaused ? 'bg-red-500 animate-pulse' : 'bg-gray-300'
                    }`}
                  />
                </div>

                {/* Vertical separator */}
                <div className="h-8 w-px bg-gray-200" />

                {/* Control buttons */}
                <div className="flex items-center gap-4">
                  {/* Pause/Resume button */}
                  <button
                    onClick={handlePauseResume}
                    className={`
                      p-3 rounded-full transition-all duration-200 
                      ${
                        isPaused
                          ? 'bg-green-50 text-green-600 hover:bg-green-100'
                          : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                      }
                    `}
                    aria-label={isPaused ? 'Resume recording' : 'Pause recording'}
                  >
                    {isPaused ? <FaPlay className="w-5 h-5" /> : <FaPause className="w-5 h-5" />}
                  </button>

                  {/* End Call button */}
                  <button
                    onClick={handleEndCall}
                    className="p-3 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all duration-200"
                    aria-label="End recording"
                  >
                    <FaStop className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default RecordingPage
