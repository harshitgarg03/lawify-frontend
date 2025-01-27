import Layout from '@components/Layout/Layout'
import { useEffect, useState, useRef } from 'react'
import Lottie from 'lottie-react'
import recordingAnimation from '@animations/voice_assistant.json' // You'll need to add this animation file
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import { TRANSCRIPTION_PAGE_ROUTE } from '@constants/pages.constants'

const RecordingPage = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()
  const { addToast } = useToast()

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

    // Create and download the audio file
    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const audioUrl = URL.createObjectURL(audioBlob)
      const link = document.createElement('a')
      link.href = audioUrl
      link.download = `recording-${new Date().toISOString()}.webm`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Cleanup and redirect
      router.push(TRANSCRIPTION_PAGE_ROUTE)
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
      <div className="relative flex flex-col items-center justify-between">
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
              {isRecording
                ? isPaused
                  ? 'Recording Paused'
                  : 'Recording in Progress'
                : 'Starting Recording...'}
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
          <div className="text-center text-sm text-gray-500 mb-24">
            <p className="mb-2">🔒 Your recording is processed securely and confidentially</p>
            <p>All data is encrypted and stored according to industry standards</p>
          </div>
        </div>

        {/* Control Panel */}
        <div className="fixed bottom-0 left-0 right-0">
          <div className="relative bg-inherit">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-gray-50 to-transparent" />
            <div className="max-w-2xl mx-auto p-6 flex justify-center gap-6 relative z-10">
              <button
                onClick={handlePauseResume}
                className={`px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  isPaused
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-yellow-600 text-white hover:bg-yellow-700'
                }`}
              >
                {isPaused ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                      />
                    </svg>
                    Resume
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 9v6m4-6v6"
                      />
                    </svg>
                    Pause
                  </>
                )}
              </button>
              <button
                onClick={handleEndCall}
                className="px-8 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                End Call
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default RecordingPage
