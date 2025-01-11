import { FaArrowUp } from 'react-icons/fa6'

const MessageSubmitButton = ({ handleSubmit }: { handleSubmit: (e: React.FormEvent) => void }) => {
  return (
    <button
      type="submit"
      className="rounded-full p-2 bg-bg_color-button-primary hover:bg-bg_color-button-primary-hover"
      onClick={(e) => handleSubmit(e)}
    >
      <FaArrowUp className="text-text_color-inverted" />
    </button>
  )
}

export default MessageSubmitButton
