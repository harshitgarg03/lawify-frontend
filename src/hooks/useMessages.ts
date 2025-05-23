import React, { useCallback } from 'react'
import { type ReactNode, useContext, useEffect, useState } from 'react'
import { INITIAL_MESSAGES } from '@constants/chat.constants'
import { NumericConversationId } from '@models/conversations'
import { MessageContextState, SimpleMessage } from '@models/messages'
import { addMessage as addMessageApi } from '@api/llms'
import { getConversationHistory as getConversationHistoryApi } from '@api/messages'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useConversations } from '@api/conversations'
import { useChatTools } from './useChatTools'

// Create context with a default value matching the full type
const MessagesContext = React.createContext<MessageContextState | null>(null)

interface MessagesProviderProps {
  children: ReactNode
}

export function MessagesProvider({ children }: MessagesProviderProps): React.ReactElement {
  const [messages, setMessages] = useState<SimpleMessage[]>([])
  const [conversationId, setConversationId] = useState<NumericConversationId>(0)
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false)
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const { refetch: refetchConversations } = useConversations(userId, accessToken || undefined)
  const { selectedCase } = useChatTools()

  const clearMessages = () => {
    setMessages([])
    setConversationId(0)
  }

  const getConversationHistory = useCallback(async () => {
    if (!conversationId || !accessToken) return
    const history = await getConversationHistoryApi(conversationId, accessToken)
    setMessages(history)
  }, [conversationId, accessToken])

  const addMessage = async (userMessage: string) => {
    if (!userMessage.trim()) {
      return
    }

    const newUserMessage: SimpleMessage = {
      role: 'user',
      content: userMessage
    }

    setMessages([...messages, newUserMessage])
  }

  const handleNewUserMessage = async (userMessage: string) => {
    if (!accessToken) {
      console.error('No access token available')
      return
    }
    // if conversationId is 'new', pass null
    // else parse int
    setIsLoadingAnswer(true)
    const response = await addMessageApi({
      userId,
      conversationId,
      content: userMessage,
      caseId: selectedCase?.id,
      accessToken
    })

    // For a new conversation, the id is 0
    // and the id of the chat is returned during the response
    // Hence, if there is a new conversation, the id will be different
    // and we need to refetch the conversations
    if (response.conversation_id && response.conversation_id !== conversationId) {
      setConversationId(response.conversation_id)
      refetchConversations()
    }

    const llmResponse: SimpleMessage = {
      role: 'assistant',
      content: response.llm_response,
      doc_content: 'case_content' in response ? response.case_content : '',
      id: response.message_id
    }

    setMessages([...messages, llmResponse])
    setIsLoadingAnswer(false)
  }

  // set the initial messages
  useEffect(() => {
    if (!messages.length) {
      setMessages(INITIAL_MESSAGES)
    }
  }, [messages])

  useEffect(() => {
    if (messages.length == 0) return

    // get the last message
    const lastMessage = messages[messages.length - 1]

    if (lastMessage.role === 'user') {
      handleNewUserMessage(lastMessage.content)
    }
  }, [messages])

  useEffect(() => {
    if (conversationId === 0) clearMessages()
    else getConversationHistory()
  }, [conversationId, getConversationHistory])

  const markFeedbackReceived = useCallback((messageId: number) => {
    setMessages((prevMessages) =>
      prevMessages.map((message) =>
        message.id === messageId ? { ...message, feedback_given: true } : message
      )
    )
  }, [])

  const contextValue: MessageContextState = {
    messages,
    setMessages,
    clearMessages,
    addMessage,
    isLoadingAnswer,
    conversationId,
    setConversationId,
    markFeedbackReceived
  }

  return React.createElement(MessagesContext.Provider, { value: contextValue }, children)
}

export function useMessages(): MessageContextState {
  const context = useContext(MessagesContext)

  if (!context) {
    throw new Error('useMessages must be used within a MessagesProvider')
  }

  return context
}
