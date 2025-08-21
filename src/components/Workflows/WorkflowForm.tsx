import { useRef } from 'react'
import MessageSubmitButton from '@components/Button/MessageSubmitButton'
import SelectDataButton from '@components/Button/SelectDataButton'
import { UserCall } from '@api/scribe'

interface WorkflowFormProps {
  prompt: string
  setPrompt: (value: string) => void
  handleSubmit: (e: React.FormEvent) => void
  canSubmit: boolean
  inputLocked: boolean
  onDataSelect?: (data: UserCall) => void
  selectedData?: UserCall | null
}

const WorkflowForm = ({
  prompt,
  setPrompt,
  handleSubmit,
  inputLocked,
  onDataSelect,
  selectedData
}: WorkflowFormProps) => {
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' && prompt.trim()) || (e.key === 'Enter' && e.metaKey && prompt.trim())) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value)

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
          Your workflow prompt
        </label>
        <textarea
          rows={2}
          ref={textAreaRef}
          placeholder="Describe what you want Lawify to do..."
          value={prompt}
          autoFocus
          className="w-full !px-6 !py-4 mb-2 rounded-t-xl text-text_color-primary border-none shadow-none backdrop-blur outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 dark:text-text_color-inverted dark:placeholder-text_color-tertiary bg-transparent resize-none"
          onChange={handleTextAreaChange}
          onKeyDown={handleKeyDown}
          disabled={inputLocked}
        />

        <div className="flex flex-row mb-2 mx-2 items-center">
          <div className="flex flex-row gap-2 justify-center items-center mr-auto ml-2">
            <SelectDataButton onDataSelect={onDataSelect} preSelectedData={selectedData} />
          </div>
          <div className="ml-auto mr-2">
            <MessageSubmitButton handleSubmit={(e) => handleSubmit(e)} />
          </div>
        </div>
      </div>
    </form>
  )
}

export default WorkflowForm
