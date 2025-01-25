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
      <div className="flex flex-col items-center justify-between h-full p-8">
        <div className="flex flex-col items-center w-full max-w-2xl">
          <div className="w-64 h-64 mb-8">
            <Lottie animationData={recordingAnimation} loop={true} autoplay={true} />
          </div>

          <div className="text-4xl font-bold mb-8">{formatTime(recordingTime)}</div>
        </div>

        {/* Control Panel */}
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg">
          <div className="max-w-2xl mx-auto p-6 flex justify-center gap-6">
            <button
              onClick={handlePauseResume}
              className={`px-8 py-3 rounded-lg font-medium transition-colors ${
                isPaused
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-yellow-600 text-white hover:bg-yellow-700'
              }`}
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={handleEndCall}
              className="px-8 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              End Call
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default RecordingPage
