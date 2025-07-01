import Layout from '@components/Layout/Layout'
import { useEffect, useState, useRef } from 'react'
import Lottie from 'lottie-react'
import recordingAnimation from '@animations/voice_assistant.json'
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import { TRANSCRIPTION_PAGE_ROUTE, CALL_DETAILS_PAGE_ROUTE } from '@constants/pages.constants'
import { v4 as uuidv4 } from 'uuid'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import LoadingOverlay from '@components/Loader/LoadingOverlay'
import { FaPause, FaPlay, FaStop } from 'react-icons/fa'
import { BiMicrophone } from 'react-icons/bi'
import { MdTimer } from 'react-icons/md'
import { createCall } from '@api/scribe'

interface TranscriptionResult {
  text: string
  language: string
  speakerId: string
  timestamp: string
  is_intermediate: boolean
}

const RecordingPage = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [lastFinalMessage, setLastFinalMessage] = useState<TranscriptionResult | null>(null)
  const [currentStreamingMessage, setCurrentStreamingMessage] = useState<TranscriptionResult | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const workletNodeRef = useRef<AudioWorkletNode | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const transcriptionContainerRef = useRef<HTMLDivElement | null>(null)
  const router = useRouter()
  const { addToast } = useToast()
  const [meetingId] = useState(() => uuidv4())
  const { id: userId } = useSelector((state: RootState) => state.user)
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<
    'disconnected' | 'connecting' | 'connected' | 'error'
  >('disconnected')

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const connectWebSocket = async (): Promise<void> => {
    return new Promise((resolve, reject) => {
      setIsConnecting(true)
      setConnectionStatus('connecting')

      // Replace with your actual WebSocket URL
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/transcribe/ws'
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('Connected to transcription service')
        setConnectionStatus('connected')
        setIsConnecting(false)
        resolve()
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setConnectionStatus('error')
        setIsConnecting(false)
        reject(error)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          handleTranscriptionResult(data)
        } catch (error) {
          console.error('Error parsing transcription result:', error)
        }
      }

      ws.onclose = (_event) => {
        console.log('WebSocket connection closed')
        setConnectionStatus('disconnected')
        setIsRecording(false)
        setIsPaused(false)
      }
    })
  }

  const handleTranscriptionResult = (data: any) => {
    if (data.error) {
      console.error('Transcription error:', data.error)
      createErrorToast(addToast, `Transcription error: ${data.error}`, {
        title: 'Transcription Error'
      })
      return
    }

    const result: TranscriptionResult = {
      text: data.text,
      language: data.language,
      speakerId: data.speakerId,
      timestamp: data.timestamp,
      is_intermediate: data.is_intermediate
    }

    if (result.is_intermediate) {
      setCurrentStreamingMessage(result)
    } else {
      setLastFinalMessage(result)
      setCurrentStreamingMessage(null) // Clear streaming when final arrives
    }
  }

  const checkAudioPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      })

      await connectWebSocket()
      await setupRecording(stream)
    } catch (err) {
      console.error('Error:', err)
      createErrorToast(
        addToast,
        'Please enable microphone access and ensure the transcription service is available.',
        {
          title: 'Setup Error',
          autoClose: false
        }
      )
      router.push(TRANSCRIPTION_PAGE_ROUTE)
    }
  }

  const setupRecording = async (stream: MediaStream) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      createErrorToast(addToast, 'WebSocket connection not ready', {
        title: 'Connection Error'
      })
      return
    }

    try {
      // Create AudioContext for raw PCM capture
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000 // 16kHz sample rate
      })
      audioContextRef.current = audioContext

      // Create AudioWorklet processor inline
      const processorCode = `
        class PCMProcessor extends AudioWorkletProcessor {
          constructor() {
            super()
          }
          
          process(inputs, outputs, parameters) {
            const input = inputs[0]
            if (input && input[0]) {
              const audioData = input[0] // Float32Array
              
              // Convert to 16-bit PCM
              const pcm16Array = new Int16Array(audioData.length)
              for (let i = 0; i < audioData.length; i++) {
                pcm16Array[i] = Math.max(-32768, Math.min(32767, Math.floor(audioData[i] * 32768)))
              }
              
              // Send PCM data to main thread
              this.port.postMessage(pcm16Array.buffer)
            }
            
            return true
          }
        }
        
        registerProcessor('pcm-processor', PCMProcessor)
      `

      // Create blob URL for the processor
      const blob = new Blob([processorCode], { type: 'application/javascript' })
      const processorUrl = URL.createObjectURL(blob)

      // Add the AudioWorklet module
      await audioContext.audioWorklet.addModule(processorUrl)

      const source = audioContext.createMediaStreamSource(stream)

      // Store the stream for cleanup
      mediaRecorderRef.current = { stream } as any

      // Create AudioWorkletNode for raw audio processing
      const workletNode = new AudioWorkletNode(audioContext, 'pcm-processor')
      workletNodeRef.current = workletNode

      workletNode.port.onmessage = (event) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN || isPaused) {
          return
        }

        const pcmData = event.data as ArrayBuffer
        wsRef.current.send(pcmData)
      }

      // Connect the audio processing chain
      source.connect(workletNode)
      workletNode.connect(audioContext.destination)

      console.log('Audio recording started')
      setIsRecording(true)
      startTimer()

      // Cleanup the blob URL
      URL.revokeObjectURL(processorUrl)
    } catch (error) {
      console.error('Error setting up PCM audio capture:', error)
      createErrorToast(addToast, 'Failed to setup audio capture. Please try again.', {
        title: 'Audio Setup Error'
      })
    }
  }

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const handlePauseResume = () => {
    if (!audioContextRef.current) return

    if (isPaused) {
      // Resume audio context
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }
      startTimer()
    } else {
      // Suspend audio context
      if (audioContextRef.current.state === 'running') {
        audioContextRef.current.suspend()
      }
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
    setIsPaused(!isPaused)
  }

  const cleanupAudioResources = () => {
    // Cleanup AudioContext and processor
    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect()
      workletNodeRef.current = null
    }

    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }

    // Stop media stream tracks
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop())
    }
  }

  const handleEndCall = async () => {
    // Cleanup audio resources
    cleanupAudioResources()

    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    // Close WebSocket connection
    if (wsRef.current) {
      wsRef.current.close()
    }

    setIsRecording(false)
    setIsPaused(false)

    try {
      // Save the call details
      const today = new Date().toISOString().split('T')[0]
      await createCall({
        sender_id: userId,
        meeting_id: meetingId,
        audio_format: 'pcm',
        date: today
      })

      router.push(CALL_DETAILS_PAGE_ROUTE(meetingId))
    } catch (error) {
      console.error('Error saving call:', error)
      createErrorToast(addToast, 'Failed to save call details. Please try again.', {
        title: 'Save Error'
      })
    }
  }

  // Auto-scroll to latest transcription
  const scrollToLatestTranscription = () => {
    // Remove this function as it's no longer needed for the new simple design
  }

  useEffect(() => {
    checkAudioPermissions()

    return () => {
      // Cleanup
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (isRecording) {
        cleanupAudioResources()
      }
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  return (
    <Layout>
      {isConnecting && (
        <LoadingOverlay text="Connecting to transcription service..." isTransparent={true} />
      )}
      <div className="relative flex flex-col items-center justify-between min-h-screen">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-blue-100 rounded-full opacity-20" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-green-100 rounded-full opacity-20" />
          <div className="absolute top-1/3 right-20 w-24 h-24 bg-yellow-100 rounded-full opacity-20" />
        </div>

        <div className="flex flex-col items-center w-full max-w-4xl relative z-10 py-8">
          {/* Header Section */}
          <h1 className="text-2xl font-bold mb-4 text-center">Live Transcription Session</h1>
          <p className="text-gray-600 mb-8 text-center max-w-lg">
            Start speaking whenever you&apos;re ready. We&apos;ll transcribe your conversation in
            real-time.
          </p>

          {/* Connection Status */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className={`w-3 h-3 rounded-full ${
                connectionStatus === 'connected'
                  ? 'bg-green-500'
                  : connectionStatus === 'connecting'
                  ? 'bg-yellow-500 animate-pulse'
                  : connectionStatus === 'error'
                  ? 'bg-red-500'
                  : 'bg-gray-300'
              }`}
            />
            <span className="text-sm font-medium">
              {connectionStatus === 'connected'
                ? 'Connected to transcription service'
                : connectionStatus === 'connecting'
                ? 'Connecting...'
                : connectionStatus === 'error'
                ? 'Connection error'
                : 'Disconnected'}
            </span>
          </div>

          {/* Animation Section */}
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
                if (!isRecording) return 'Ready to Record'
                if (isPaused) return 'Recording Paused'
                return 'Recording & Transcribing'
              })()}
            </span>
          </div>

          <div className="text-4xl font-bold mb-6">{formatTime(recordingTime)}</div>

          {/* Beautiful Gradient Chat-like Transcription UI */}
          {(lastFinalMessage || currentStreamingMessage) && (
            <div className="w-full max-w-6xl mb-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Final Message - Left Side */}
                {lastFinalMessage && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-indigo-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500" />
                    <div className="relative bg-white/90 backdrop-blur-sm border border-white/50 rounded-2xl p-6 shadow-xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg" />
                        <span className="text-sm font-semibold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                          Final Message
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            {lastFinalMessage.speakerId}
                          </span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {lastFinalMessage.language}
                          </span>
                          <span className="text-xs text-gray-400">
                            {lastFinalMessage.timestamp}s
                          </span>
                        </div>
                        <p className="text-gray-800 leading-relaxed font-medium">
                          {lastFinalMessage.text}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Streaming Message - Right Side */}
                {currentStreamingMessage && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-400/20 via-orange-500/20 to-red-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 animate-pulse" />
                    <div className="relative bg-white/90 backdrop-blur-sm border border-white/50 rounded-2xl p-6 shadow-xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 shadow-lg animate-pulse" />
                        <span className="text-sm font-semibold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                          Live Streaming
                        </span>
                        <div className="flex items-center gap-1">
                          <div className="w-1 h-1 rounded-full bg-amber-500 animate-bounce" />
                          <div 
                            className="w-1 h-1 rounded-full bg-amber-500 animate-bounce"
                            style={{ animationDelay: '0.1s' }}
                          />
                          <div 
                            className="w-1 h-1 rounded-full bg-amber-500 animate-bounce"
                            style={{ animationDelay: '0.2s' }}
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                            {currentStreamingMessage.speakerId}
                          </span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {currentStreamingMessage.language}
                          </span>
                          <span className="text-xs text-gray-400">
                            {currentStreamingMessage.timestamp}s
                          </span>
                        </div>
                        <p className="text-gray-700 leading-relaxed italic bg-gradient-to-r from-gray-600 to-gray-800 bg-clip-text text-transparent">
                          {currentStreamingMessage.text.length > 150
                            ? currentStreamingMessage.text.substring(0, 150) + '...'
                            : currentStreamingMessage.text}
                          <span className="inline-block w-2 h-5 bg-gradient-to-r from-amber-500 to-orange-500 ml-1 animate-pulse" />
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recording Tips */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8 w-full max-w-xl">
            <h3 className="font-semibold mb-3 text-blue-800">Tips for Better Transcription:</h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li>• Speak clearly and at a normal pace</li>
              <li>• Keep background noise to a minimum</li>
              <li>• Stay within 2 feet of your microphone</li>
              <li>• The service supports English and Hindi</li>
              <li>• Different speakers will be automatically identified</li>
            </ul>
          </div>

          {/* Privacy Notice */}
          <div className="text-center text-sm text-gray-500">
            <p className="mb-2">🔒 Your recording is processed securely and confidentially</p>
            <p>Real-time transcription with automatic language detection</p>
          </div>
        </div>

        {/* Control Panel */}
        <div className="fixed bottom-6 z-40">
          <div className="relative">
            {/* Main control panel */}
            <div className="bg-white border border-gray-200 rounded-full shadow-lg backdrop-blur-sm">
              <div className="px-6 py-3 flex items-center gap-8">
                {/* Recording info */}
                <div className="flex items-center gap-4">
                  {/* Status with mic */}
                  <div className="flex items-center gap-2">
                    <BiMicrophone className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700 min-w-[80px]">
                      {(() => {
                        if (!isRecording) return 'Ready'
                        if (isPaused) return 'Paused'
                        return 'Live'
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
                    disabled={!isRecording || connectionStatus !== 'connected'}
                    className={`
                      p-3 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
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
                    disabled={connectionStatus === 'connecting'}
                    className="p-3 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
