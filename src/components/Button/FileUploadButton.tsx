import { FaPaperclip } from 'react-icons/fa6'
import { useRef } from 'react'
import IconButton from './IconButton'

const FileUploadButton = ({ handleUpload }: { handleUpload: (e: React.FormEvent) => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUpload(e)
    }
  }

  return (
    <>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <IconButton icon={<FaPaperclip />} onClick={handleClick} size={16} />
    </>
  )
}

export default FileUploadButton
