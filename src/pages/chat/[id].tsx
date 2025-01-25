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
    console.log('setting id int to be ', idInt)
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
      <div className="flex-grow flex flex-col">
        {/* Messages being rendered on the screen */}
        {hasChatStarted && (
          <div className="overflow-none max-h-[calc(100vh-250px)]">
            <MessagesList />
          </div>
        )}

        {/* Message form */}
        <div className={`${hasChatStarted ? 'mt-auto' : 'my-auto'}`} ref={messagesListRef}>
          {/* Header when no messages have been sent */}
          <div className="flex flex-row w-full justify-center items-center">
            {!hasChatStarted && (
              <div className="text-center text-3xl font-medium my-4">What can I help with?</div>
            )}
          </div>

          <MessageForm />
        </div>
      </div>
    </Layout>
  )
}

export default ChatPage
