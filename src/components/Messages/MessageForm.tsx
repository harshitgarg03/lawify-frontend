import { useMessages } from 'hooks/useMessages'
import { useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUsageStats, checkFeatureAccess } from '@api/usage'
import { useUsageLimitModal } from '@hooks/useUsageLimitModal'
import MessageSubmitButton from '@components/Button/MessageSubmitButton'
// TODO: Uncomment below when we handle file uploads
// import FileUploadButton from '@components/Button/FileUploadButton'
import CreateCaseButton from '@components/Button/CreateCaseButton'

const MessageForm = () => {
  const [content, setContent] = useState('')
  const textAreaRef = useRef<HTMLTextAreaElement>(null)
  const { addMessage } = useMessages()
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { usage } = useUsageStats(clerkUserId)
  const { showUsageLimitModal } = useUsageLimitModal()

  // TODO: Uncomment below when we handle file uploads
  // const handleUpload = async (e: React.FormEvent) => {
  //   e?.preventDefault()
  //   console.log('upload')
  // }

  const resetTextArea = () => {
    setContent('')
    if (textAreaRef.current) {
      textAreaRef.current.style.height = 'auto'
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault()
    if (!content.trim()) return

    // Check if user has access to send messages
    if (usage && !checkFeatureAccess(usage)) {
      showUsageLimitModal()
      return
    }

    addMessage(content)
    resetTextArea()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      (e.key === 'Enter' && content.trim()) ||
      (e.key === 'Enter' && e.metaKey && content.trim())
    ) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)

    // Auto-resize logic
    e.target.style.height = 'auto' // reset the height
    const maxLines = 8
    const lineHeight = 28 // adjust to match your styling
    const currentScrollHeight = e.target.scrollHeight

    if (currentScrollHeight > lineHeight * maxLines) {
      e.target.style.height = `${lineHeight * maxLines}px`
      e.target.style.overflowY = 'auto'
    } else {
      e.target.style.height = `${currentScrollHeight}px`
      e.target.style.overflowY = 'hidden'
    }
  }

  return (
    <form className="relative mx-auto max-w-4xl rounded-t-xl mb-4" onSubmit={handleSubmit}>
      <div className="flex flex-col rounded-2xl border-t border-l border-r border-border_color-messagebox bg-bg_color-messagebox backdrop-blur">
        <label htmlFor="content" className="sr-only">
          Your message
        </label>
        <textarea
          rows={1}
          ref={textAreaRef}
          placeholder="Message Lawify"
          value={content}
          autoFocus
          className="w-full !px-6 !py-4 mb-2 rounded-t-xl text-text_color-primary border-none shadow-none backdrop-blur outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 dark:text-text_color-inverted dark:placeholder-text_color-tertiary bg-transparent resize-none"
          onChange={handleTextAreaChange}
          onKeyDown={handleKeyDown}
        />

        <div className="flex flex-row mb-2 mx-2 items-center">
          <div className="flex flex-row gap-2 justify-center items-center mr-auto ml-2">
            {/* // TODO: Uncomment below when we handle file uploads  */}
            {/* <FileUploadButton handleUpload={handleUpload} /> */}
            <CreateCaseButton />
          </div>
          <div className="ml-auto mr-2">
            <MessageSubmitButton handleSubmit={(e) => handleSubmit(e)} />
          </div>
        </div>
      </div>
    </form>
  )
}

export default MessageForm
