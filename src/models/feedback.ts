export interface MessageFeedback {
  message_id: number
  user_id: number
  overall_rating: number
  accuracy_score?: number
  completeness_score?: number
  clarity_score?: number
  feedback_text?: string
}

export interface FeedbackFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (feedback: MessageFeedback) => Promise<void>
  messageId: number
  userId: number
}
