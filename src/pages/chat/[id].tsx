import MessageForm from '@components/Messages/MessageForm'
import MessagesList from '@components/Messages/MessagesList'
import { NextPage } from 'next'
import { useMessages } from '@hooks/useMessages'
import Layout from '@components/Layout/Layout'
import { useEffect, useRef, useState } from 'react'
import { ConversationId, NEW_CONVERSATION_ID } from '@models/conversations'
import { useRouter } from 'next/router'
import { NO_OF_TEMPLATE_MESSAGES } from '@constants/chat.constants'

interface ChatPageProps {
  id: ConversationId
}

const ChatPage: NextPage<ChatPageProps> = () => {
  const [hasChatStarted, setHasChatStarted] = useState(false)
  const { messages, setConversationId, isLoadingAnswer } = useMessages()
  const messagesListRef = useRef<HTMLDivElement>(null)

  const router = useRouter()
  const { id } = router.query

  // When the messages changes, scroll the messages list to the bottom
  useEffect(() => {
    if (messagesListRef.current) {
      messagesListRef.current.scrollTop = messagesListRef.current.scrollHeight
    }
  }, [messages])

  // set the conversation id
  useEffect(() => {
    // if string array or undefined, return
    if (typeof id !== 'string' || !id) {
      return
    }

    // if the id is new, then 0
    // else convert to number
    const idInt = id === NEW_CONVERSATION_ID ? 0 : parseInt(id)
    setConversationId(idInt)
  }, [id, setConversationId])

  useEffect(() => {
    if (isLoadingAnswer || messages.length > NO_OF_TEMPLATE_MESSAGES) {
      setHasChatStarted(true)
    } else {
      setHasChatStarted(false)
    }
  }, [isLoadingAnswer, messages])

  return (
    <Layout>
      {!hasChatStarted ? (
        // Full height centered layout when no chat has started

        <div
          className="h-full flex flex-col justify-center items-center px-4"
          style={{ minHeight: 'calc(100vh - 120px)' }}
        >


          <div className="text-center mb-8">
            <div className="text-3xl font-medium mb-4">What can I help with?</div>
          </div>
          <div className="w-full max-w-2xl">
            <MessageForm />
          </div>
        </div>
      ) : (
        // Standard chat layout when chat has started
        <div className="h-full flex flex-col">
          <div className="flex-1 overflow-y-auto" ref={messagesListRef}>
            <MessagesList />
          </div>
          <div className="flex-shrink-0 p-4">
            <MessageForm />
          </div>
        </div>
      )}
    </Layout>
  )
}

export default ChatPage
