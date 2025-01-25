import { SimpleMessage } from '@models/messages'

export const NO_OF_TEMPLATE_MESSAGES = 1

export const LOADING_TEXT_LIST = [
  'Give me a second, let me check on that for you.........',
  'Putting on my thinking cap.........',
  'Just a moment, brewing up the answer for you.........',
  'Your answer is on the way.........',
  'Searching through my knowledge base.........',
  'Processing your request.........',
  'Analyzing the information.........',
  'Let me gather my thoughts.........',
  'Crafting a response for you.........',
  'Working on your answer.........',
  'Connecting the dots.........',
  'Almost there, just finalizing.........',
  'Donna is thinking.........',
  'Looking into that for you.........',
  'Give me a moment to process that.........'
]

export function getRandomLoadingText() {
  return LOADING_TEXT_LIST[Math.floor(Math.random() * LOADING_TEXT_LIST.length)]
}

export const TYPE_WRITER_SPEED = 60 // in ms
export const LOADING_TEXT_SPEED = 3000 // in ms

export const CRAFT_TOOL = 'craft'

// Initial messages
export const INITIAL_MESSAGES: SimpleMessage[] = [
  {
    role: 'system',
    content: 'You are ChatGPT, a large language model trained by OpenAI.'
  }
]
