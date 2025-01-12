import { useMessages } from 'hooks/useMessages'
import { useState, useRef } from 'react'
import MessageSubmitButton from '@components/Button/MessageSubmitButton'
import FileUploadButton from '@components/Button/FileUploadButton'
import CreateCaseButton from '@components/Button/CreateCaseButton'

const MessageForm = () => {
  const [content, setContent] = useState('')
  const textAreaRef = useRef<HTMLTextAreaElement>(null)
  const { addMessage } = useMessages()

  const handleUpload = async (e: React.FormEvent) => {
    e?.preventDefault()
    console.log('upload')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault()
    if (!content.trim()) return
    addMessage(content)
    setContent('')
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
    <form className="relative mx-auto max-w-[80%] rounded-t-xl mb-4" onSubmit={handleSubmit}>
      <div className="flex flex-col supports-backdrop-blur:bg-white/95 rounded-2xl border-t border-l border-r border-border_color-messagebox dark:border-border_color-messagebox_dark bg-bg_color-messagebox backdrop-blur">
        <label htmlFor="content" className="sr-only">
          Your message
        </label>
        <textarea
          rows={1}
          ref={textAreaRef}
          placeholder="Message Donna"
          value={content}
          autoFocus
          className="w-full !px-6 !py-4 mb-2 rounded-t-xl text-text_color-primary border-none shadow-none backdrop-blur outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 dark:text-text_color-inverted dark:placeholder-text_color-tertiary bg-transparent resize-none"
          onChange={handleTextAreaChange}
          onKeyDown={handleKeyDown}
        />

        <div className="flex flex-row mb-2 mx-2">
          <div className="flex flex-row gap-2 justify-center items-center mr-auto ml-2">
            <FileUploadButton handleUpload={handleUpload} />
            <CreateCaseButton handleUpload={handleUpload} />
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
