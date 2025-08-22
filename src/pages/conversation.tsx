import Layout from '@components/Layout/Layout'
import { useState, useEffect, useCallback, useRef } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import recordingAnimation from '@animations/voice_assistant.json'
import { useConversation } from '@elevenlabs/react'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import StepIndicator from '@components/StepIndicator/StepIndicator'
import { FaPlay, FaStop } from 'react-icons/fa'
import { BiMicrophone } from 'react-icons/bi'
import { MdTimer } from 'react-icons/md'
import { useAppDispatch, useAppSelector } from '@redux/store'
import {
  startSession,
  endSession,
  addFinalMessage,
  selectCurrentSession
} from '@redux/slices/conversationSlice'

// Dynamic import of Lottie to avoid SSR issues
const Lottie = dynamic(() => import('lottie-react'), {
  ssr: false,
  loading: () => <div className="w-64 h-64" />
})

interface StreamingMessage {
  content: string
  speaker: 'user' | 'agent'
  timestamp: number
}

interface LastMessages {
  agent: StreamingMessage | null
  user: StreamingMessage | null
}

// Utility function to truncate text to 2 lines (approximately 120 characters)
const truncateText = (text: string, maxChars = 120): string => {
  if (text.length <= maxChars) return text
  return text.substring(0, maxChars).trim() + '...'
}

// Inline transcription component for timer area
interface InlineTranscriptionProps {
  streamingMessage: StreamingMessage | null
  lastFinalMessages: LastMessages
}

const InlineTranscription: React.FC<InlineTranscriptionProps> = ({
  streamingMessage,
  lastFinalMessages
}) => {
  // Determine which messages to show (max 2, most recent at bottom)
  const getMessagesToShow = (): Array<StreamingMessage & { isStreaming: boolean }> => {
    const messages: Array<StreamingMessage & { isStreaming: boolean }> = []

    // Add final messages
    if (lastFinalMessages.agent) {
      messages.push({ ...lastFinalMessages.agent, isStreaming: false })
    }
    if (lastFinalMessages.user) {
      messages.push({ ...lastFinalMessages.user, isStreaming: false })
    }

    // Add streaming message (if any)
    if (streamingMessage) {
      // Check if we already have a final message from the same speaker
      const existingIndex = messages.findIndex((msg) => msg.speaker === streamingMessage.speaker)
      if (existingIndex >= 0) {
        // Replace the existing message with the streaming one
        messages[existingIndex] = { ...streamingMessage, isStreaming: true }
      } else {
        // Add new streaming message
        messages.push({ ...streamingMessage, isStreaming: true })
      }
    }

    // Sort by timestamp and keep only the last 2
    return messages.sort((a, b) => a.timestamp - b.timestamp).slice(-2)
  }

  const messages = getMessagesToShow()

  return (
    <div className="space-y-2">
      {messages.map((message) => {
        const isAgent = message.speaker === 'agent'
        const truncatedContent = truncateText(message.content)

        return (
          <div
            key={`${message.speaker}-${message.timestamp}`}
            className={`flex ${isAgent ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[70%] p-3 rounded-lg text-sm ${
                isAgent
                  ? 'bg-sage-50/80 border-l-2 border-sage-400'
                  : 'bg-accent-50/80 border-l-2 border-accent-400'
              } ${message.isStreaming ? 'opacity-70 italic' : ''}`}
            >
              <div
                className={`flex items-center gap-2 mb-1 ${
                  isAgent ? 'justify-start' : 'justify-end'
                }`}
              >
                {message.isStreaming && (
                  <div
                    className={`w-2 h-2 rounded-full animate-pulse ${
                      isAgent ? 'bg-sage-400' : 'bg-accent-400'
                    }`}
                  />
                )}
              </div>
              <p
                className={`${
                  isAgent ? 'text-left' : 'text-right'
                } leading-relaxed text-text_color-primary`}
              >
                {truncatedContent}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const ConversationPage = () => {
  const [conversationTime, setConversationTime] = useState(0)
  const [isConnecting, setIsConnecting] = useState(false)
  const [autoStarted, setAutoStarted] = useState(false)
  const [currentStreamingMessage, setCurrentStreamingMessage] = useState<StreamingMessage | null>(
    null
  )
  const [lastFinalMessages, setLastFinalMessages] = useState<LastMessages>({
    agent: null,
    user: null
  })
  // Local sessionId ref to avoid closure issues
  const sessionIdRef = useRef<string | null>(null)
  const { addToast } = useToast()
  const dispatch = useAppDispatch()
  const currentSessionId = useAppSelector(selectCurrentSession)
  const router = useRouter()

  // Step configuration for the process indicator
  const processSteps = [
    { id: 'share', label: 'Share Your Story' },
    { id: 'upload', label: 'Upload Documents' },
    { id: 'advice', label: 'Get Advice' }
  ]

  // Eleven Labs conversation hook
  const conversation = useConversation({
    onConnect: () => {
      console.log('=== ON CONNECT DEBUG ===')
      console.log('Connected to Eleven Labs')
      setIsConnecting(false)
      const sessionId = Date.now().toString()
      console.log('Generated sessionId:', sessionId)
      // Store in both Redux and ref
      sessionIdRef.current = sessionId
      dispatch(startSession(sessionId))
      console.log('Dispatched startSession with ID:', sessionId)
      console.log('Set sessionIdRef.current to:', sessionId)
      console.log('=== END ON CONNECT DEBUG ===')
    },
    onDisconnect: () => {
      console.log('=== ON DISCONNECT DEBUG ===')
      console.log('Disconnected from Eleven Labs')
      setConversationTime(0)
      setCurrentStreamingMessage(null)
      setLastFinalMessages({ agent: null, user: null })
      sessionIdRef.current = null
      dispatch(endSession())
      console.log('Dispatched endSession - currentSessionId is now null')
      console.log('Cleared sessionIdRef.current')
      console.log('=== END ON DISCONNECT DEBUG ===')
    },
    onError: (error) => {
      console.error('Conversation error:', error)
      createErrorToast(
        addToast,
        'Unable to connect to Sarah. Please refresh the page or go back to the home page and try again.',
        {
          title: 'Connection Error'
        }
      )
      setIsConnecting(false)
    },
    onMessage: (message) => {
      console.log('=== ELEVEN LABS MESSAGE RECEIVED ===')
      console.log('Raw message:', message)
      console.log('Message type:', typeof message)
      console.log('Message keys:', message ? Object.keys(message) : 'null/undefined')

      // Parse message for transcription
      if (message && typeof message === 'object') {
        const messageObj = message as any
        console.log('Parsed message object:', messageObj)

        // Try different possible message formats
        let speaker: 'user' | 'agent' | null = null
        let content = ''
        let isTentative = false

        // Format 1: Check for source field (likely correct format)
        if (messageObj.source) {
          console.log('Found source field:', messageObj.source)
          speaker =
            messageObj.source === 'ai' ? 'agent' : messageObj.source === 'user' ? 'user' : null
          content = messageObj.message || messageObj.text || messageObj.content || ''
          isTentative = messageObj.is_final === false || messageObj.tentative === true
        }
        // Format 2: Check for type field (our original guess)
        else if (messageObj.type === 'user_transcript' || messageObj.type === 'agent_response') {
          console.log('Found type field:', messageObj.type)
          speaker = messageObj.type === 'user_transcript' ? 'user' : 'agent'
          content = messageObj.message || messageObj.text || messageObj.content || ''
          isTentative = messageObj.is_final === false || messageObj.tentative === true
        }
        // Format 3: Direct message string
        else if (typeof messageObj === 'string') {
          console.log('Message is direct string:', messageObj)
          content = messageObj
          speaker = 'agent' // Default to agent for simple strings
          isTentative = false
        }
        // Format 4: Check for any text content
        else if (messageObj.message || messageObj.text || messageObj.content) {
          console.log('Found text content without clear source')
          content = messageObj.message || messageObj.text || messageObj.content || ''
          speaker = 'agent' // Default to agent
          isTentative = messageObj.is_final === false || messageObj.tentative === true
        }

        console.log('Parsed data:')
        console.log('- Speaker:', speaker)
        console.log('- Content:', content)
        console.log('- Is tentative:', isTentative)
        console.log('- Content length:', content.length)

        if (speaker && content.trim()) {
          const messageData: StreamingMessage = {
            content: content.trim(),
            speaker,
            timestamp: Date.now()
          }

          console.log('Creating message:', messageData, 'isTentative:', isTentative)

          if (isTentative) {
            // For tentative messages: update streaming state
            console.log('Setting current streaming message')
            setCurrentStreamingMessage(messageData)
          } else {
            // For final messages: move to last final messages and clear streaming
            console.log('Setting final message for speaker:', speaker)
            setLastFinalMessages((prev) => ({
              ...prev,
              [speaker]: messageData
            }))

            // Clear streaming message if it's from the same speaker
            setCurrentStreamingMessage((prev) => (prev && prev.speaker === speaker ? null : prev))

            // Store final messages in Redux
            console.log('=== REDUX DISPATCH DEBUG ===')
            console.log('currentSessionId from Redux:', currentSessionId)
            console.log('sessionIdRef.current:', sessionIdRef.current)
            console.log('About to dispatch message:', content.trim().substring(0, 50) + '...')
            
            // Use sessionIdRef as primary, fallback to currentSessionId
            const sessionIdToUse = sessionIdRef.current || currentSessionId
            
            if (sessionIdToUse) {
              console.log('Dispatching final message to Redux for session:', sessionIdToUse)
              dispatch(
                addFinalMessage({
                  content: content.trim(),
                  speaker,
                  timestamp: Date.now(),
                  sessionId: sessionIdToUse
                })
              )
              console.log('Message dispatched successfully')
            } else {
              console.log('ERROR: No sessionId available - message NOT saved to Redux!')
              console.log('Both sessionIdRef.current and currentSessionId are null')
            }
            console.log('=== END REDUX DISPATCH DEBUG ===')
          }
        } else {
          console.log('Skipping message - no speaker or empty content')
        }
      } else {
        console.log('Skipping message - not an object or null/undefined')
      }
      console.log('=== END MESSAGE PROCESSING ===')
    }
  })

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartConversation = useCallback(async () => {
    const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID

    if (!agentId) {
      createErrorToast(
        addToast,
        'Agent ID not configured. Please set NEXT_PUBLIC_ELEVENLABS_AGENT_ID.',
        {
          title: 'Configuration Error'
        }
      )
      return
    }

    try {
      setIsConnecting(true)

      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true })

      // Start the conversation
      await conversation.startSession({
        agentId,
        connectionType: 'websocket'
      })
    } catch (error) {
      console.error('Failed to start conversation:', error)
      createErrorToast(
        addToast,
        'Unable to start conversation with Sarah. Please refresh the page or go back to the home page and try again. Make sure microphone access is allowed.',
        {
          title: 'Conversation Error'
        }
      )
      setIsConnecting(false)
    }
  }, [addToast, conversation])

  const handleEndConversation = async () => {
    try {
      await conversation.endSession()
      // Navigate to files page after ending conversation
      router.push('/files')
    } catch (error) {
      console.error('Error ending conversation:', error)
    }
  }

  // Auto-start conversation after 3 seconds
  useEffect(() => {
    if (!autoStarted && conversation.status === 'disconnected') {
      const autoStartTimer = setTimeout(() => {
        setAutoStarted(true)
        handleStartConversation()
      }, 1500)

      return () => clearTimeout(autoStartTimer)
    }
  }, [autoStarted, conversation.status, handleStartConversation])

  // Timer effect for active conversations
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (conversation.status === 'connected') {
      interval = setInterval(() => {
        setConversationTime((prev) => prev + 1)
      }, 1000)
    } else {
      setConversationTime(0)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [conversation.status])

  const getStatusText = () => {
    switch (conversation.status) {
      case 'connected':
        return conversation.isSpeaking ? 'Sarah Speaking' : 'Listening'
      case 'connecting':
        return 'Getting ready'
      case 'disconnected':
        return 'Ready'
      default:
        return 'Ready'
    }
  }

  return (
    <Layout>
      <div className="w-full h-full relative">
        {/* Background Elements - Sage Green Design System */}
        <div className="absolute inset-0 bg-gradient-to-br from-sage-50 via-bg_color-page to-accent-50">
          {/* Subtle texture pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%238da58b' fill-opacity='0.03'%3E%3Ccircle cx='20' cy='20' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat'
            }}
          />

          {/* Gentle floating elements */}
          <div className="absolute top-32 left-16 w-24 h-24 bg-sage-200 rounded-full opacity-20 animate-pulse" />
          <div className="absolute bottom-40 right-20 w-32 h-32 bg-accent-200 rounded-full opacity-15 animate-pulse" />
          <div
            className="absolute top-1/2 left-1/4 w-16 h-16 bg-sage-300 rounded-full opacity-10 animate-pulse"
            style={{ animationDelay: '1s' }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 py-8">
          {/* Step Indicator */}
          <div className="mb-16">
            <StepIndicator steps={processSteps} variant="pill" className="" currentStepId="share" />
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-semibold">
              <span className="text-text_color-primary">Speak to</span>{' '}
              <span className="text-sage-600">Sarah</span>
            </h1>
          </div>

          {/* Description */}
          <div className="text-center mb-12">
            <p className="text-xl md:text-2xl font-light text-text_color-secondary max-w-3xl mx-auto leading-relaxed">
              Have a natural conversation with Sarah for legal guidance, case analysis, and support.
            </p>
          </div>

          {/* Animation Area */}
          <div className="w-full max-w-4xl mb-8 flex flex-col items-center justify-center">
            {/* Status Display - Above Circle */}
            <div className="flex items-center gap-3 mb-6">
              <div
                className={`w-3 h-3 rounded-full ${
                  conversation.status === 'connected'
                    ? conversation.isSpeaking
                      ? 'bg-accent-400 animate-pulse'
                      : 'bg-sage-400 animate-pulse'
                    : 'bg-sage-200'
                }`}
              />
              <span className="text-lg font-medium text-text_color-primary">{getStatusText()}</span>
            </div>

            {/* Animated Circle */}
            <div className="w-64 h-64 mb-6">
              <Lottie
                animationData={recordingAnimation}
                loop={conversation.status === 'connected'}
                autoplay={conversation.status === 'connected'}
              />
            </div>

            {/* Timer/Transcription Area - Below Circle */}
            <div className="w-full max-w-2xl">
              {/* Show transcription if we have messages, otherwise show timer */}
              {(currentStreamingMessage || lastFinalMessages.agent || lastFinalMessages.user) &&
              conversation.status === 'connected' ? (
                <div className="space-y-3 min-h-[120px]">
                  {/* Inline transcription display - 2 message limit */}
                  <InlineTranscription
                    streamingMessage={currentStreamingMessage}
                    lastFinalMessages={lastFinalMessages}
                  />
                </div>
              ) : (
                /* Timer display when no active transcription */
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-text_color-primary">
                    {formatTime(conversationTime)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Control Panel - Glass-morphism Design */}
        <div className="fixed bottom-12 left-1/2 transform -translate-x-1/2 z-40">
          <div className="relative">
            <div className="bg-white/80 border border-sage-200/50 rounded-full shadow-lg backdrop-blur-sm">
              <div className="px-8 py-4 flex items-center gap-8">
                {/* Status Info */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <BiMicrophone className="w-5 h-5 text-sage-600" />
                    <span className="text-sm font-medium text-text_color-primary min-w-[80px]">
                      {getStatusText()}
                    </span>
                  </div>

                  <div className="w-1 h-1 bg-sage-300 rounded-full" />

                  <div className="flex items-center gap-2">
                    <MdTimer className="w-5 h-5 text-sage-600" />
                    <span className="text-sm font-medium text-text_color-primary">
                      {formatTime(conversationTime)}
                    </span>
                  </div>

                  <div
                    className={`h-2 w-2 rounded-full ${
                      conversation.status === 'connected'
                        ? 'bg-sage-400 animate-pulse'
                        : 'bg-sage-200'
                    }`}
                  />
                </div>

                {/* Vertical separator */}
                <div className="h-8 w-px bg-sage-200" />

                {/* Control buttons */}
                <div className="flex items-center gap-4">
                  {conversation.status === 'disconnected' ? (
                    <button
                      onClick={handleStartConversation}
                      disabled={isConnecting}
                      className="p-3 bg-sage-100/80 text-sage-600 rounded-full hover:bg-sage-200 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Start conversation"
                    >
                      <FaPlay className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleEndConversation}
                      className="p-3 bg-accent-100/80 text-accent-600 rounded-full hover:bg-accent-200 hover:scale-105 transition-all duration-300"
                      aria-label="End conversation"
                    >
                      <FaStop className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ConversationPage
