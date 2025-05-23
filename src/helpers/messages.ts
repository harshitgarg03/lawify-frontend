import { ChatCompletionMessageParam } from 'openai/resources'
import { BackendMessage, SimpleMessage } from '@models/messages'

export const convertToSimpleMessage = (chatMessage: ChatCompletionMessageParam): SimpleMessage => {
  return {
    role: chatMessage.role as 'system' | 'user' | 'assistant',
    content: chatMessage.content as string
  }
}

export const convertToChatCompletionMessageParam = (
  simpleMessage: SimpleMessage
): ChatCompletionMessageParam => {
  return {
    role: simpleMessage.role,
    content: simpleMessage.content
  }
}

export const convertBackendMessageToSimpleMessage = (
  backendMessage: BackendMessage
): SimpleMessage => {
  return {
    role: backendMessage.is_user_message ? 'user' : 'assistant',
    content: backendMessage.content,
    doc_content: backendMessage.case_content ?? '',
    id: backendMessage.id,
    feedback_given: backendMessage.feedback_given || false
  }
}

export const convertBackendMessageToSimpleMessageArray = (
  backendMessages: BackendMessage[]
): SimpleMessage[] => {
  const output = backendMessages.map(convertBackendMessageToSimpleMessage)
  console.log(output)
  return output
}
