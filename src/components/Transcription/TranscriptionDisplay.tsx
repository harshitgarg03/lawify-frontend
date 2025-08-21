import { useEffect } from 'react'

interface StreamingMessage {
  content: string
  speaker: 'user' | 'agent'
  timestamp: number
}

interface LastMessages {
  agent: StreamingMessage | null
  user: StreamingMessage | null
}

interface TranscriptionDisplayProps {
  streamingMessage: StreamingMessage | null
  lastFinalMessages: LastMessages
  className?: string
}

const TranscriptionDisplay = ({
  streamingMessage,
  lastFinalMessages,
  className = ''
}: TranscriptionDisplayProps) => {
  // Debug logging for transcription display
  useEffect(() => {
    console.log('=== TRANSCRIPTION DISPLAY UPDATE ===')
    console.log('Streaming message:', streamingMessage)
    console.log('Last final messages:', lastFinalMessages)
    console.log('=== END TRANSCRIPTION DISPLAY ===')
  }, [streamingMessage, lastFinalMessages])

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })
  }

  // Determine what to show for each speaker
  const getMessageToShow = (speaker: 'agent' | 'user') => {
    // If there's a streaming message from this speaker, show it
    if (streamingMessage && streamingMessage.speaker === speaker) {
      return {
        ...streamingMessage,
        isStreaming: true
      }
    }
    // Otherwise show the last final message
    const finalMessage = lastFinalMessages[speaker]
    return finalMessage ? { ...finalMessage, isStreaming: false } : null
  }

  const agentMessage = getMessageToShow('agent')
  const userMessage = getMessageToShow('user')

  return (
    <div className={`w-full h-32 ${className}`}>
      <div className="h-full bg-white/50 backdrop-blur-sm border border-sage-200/50 rounded-lg p-4 relative">
        {!agentMessage && !userMessage ? (
          <div className="text-center text-text_color-secondary py-8">
            <p className="text-sm">Transcription will appear here during conversation</p>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-between">
            {/* Sarah's Message - Top-left, 70% width */}
            <div className="flex justify-start mb-2">
              {agentMessage && (
                <div className="w-[70%] bg-sage-50/80 p-3 rounded-lg border-l-2 border-sage-400">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-sage-600">Sarah</span>
                    {agentMessage.isStreaming && (
                      <div className="w-2 h-2 bg-sage-400 rounded-full animate-pulse" />
                    )}
                  </div>
                  <p
                    className={`text-sm ${
                      agentMessage.isStreaming
                        ? 'text-text_color-secondary italic opacity-70'
                        : 'text-text_color-primary'
                    }`}
                  >
                    {agentMessage.content}
                  </p>
                  <p className="text-xs text-text_color-tertiary mt-1">
                    {formatTime(agentMessage.timestamp)}
                  </p>
                </div>
              )}
            </div>

            {/* User's Message - Bottom-right, 70% width */}
            <div className="flex justify-end">
              {userMessage && (
                <div className="w-[70%] bg-accent-50/80 p-3 rounded-lg border-l-2 border-accent-400">
                  <div className="flex items-center justify-end gap-2 mb-1">
                    {userMessage.isStreaming && (
                      <div className="w-2 h-2 bg-accent-400 rounded-full animate-pulse" />
                    )}
                    <span className="text-xs font-medium text-accent-600">You</span>
                  </div>
                  <p
                    className={`text-sm text-right ${
                      userMessage.isStreaming
                        ? 'text-text_color-secondary italic opacity-70'
                        : 'text-text_color-primary'
                    }`}
                  >
                    {userMessage.content}
                  </p>
                  <p className="text-xs text-text_color-tertiary mt-1 text-right">
                    {formatTime(userMessage.timestamp)}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TranscriptionDisplay
