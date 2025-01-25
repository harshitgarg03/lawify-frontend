import { FaPlus, FaX } from 'react-icons/fa6'
import { useState, useEffect } from 'react'
import IconButton from './IconButton'
import RenderCaseTemplates from '@components/Case/CaseTemplates'
import { useCaseTemplates } from '@api/case'
import { useChatTools } from '@hooks/useChatTools'
import { useRouter } from 'next/router'
import { useMessages } from '@hooks/useMessages'
import { CRAFT_TOOL } from '@constants/pages.constants'

const CreateCaseButton = () => {
  const [showCaseTemplates, setShowCaseTemplates] = useState(false)
  const { data: caseTemplates } = useCaseTemplates()
  const { selectedCase } = useChatTools()
  const router = useRouter()
  const { conversationId } = useMessages()

  useEffect(() => {
    const { tools } = router.query
    if (tools === CRAFT_TOOL && conversationId === 0) {
      setShowCaseTemplates(true)
    } else {
      setShowCaseTemplates(false)
    }
  }, [router.query, conversationId])

  const handleButtonClick = () => {
    setShowCaseTemplates(!showCaseTemplates)
  }

  return (
    <>
      {showCaseTemplates && (
        <div className="absolute top-[-205%] left-0 w-full h-[200%] rounded-2xl bg-bg_color-messagebox backdrop-blur px-6 py-4 overflow-auto scrollbar-hide">
          <div className="flex flex-col">
            {/* Header */}
            <div className="flex flex-row justify-between items-center mb-2">
              <div className="text-text_color-primary text-md ">Create a case</div>
              <IconButton icon={<FaX />} onClick={handleButtonClick} size={16} />
            </div>
            {/* Header End */}

            {/* Case Templates */}
            <RenderCaseTemplates
              caseTemplates={caseTemplates || []}
              handleClose={handleButtonClick}
            />
            {/* Case Templates End */}
          </div>
        </div>
      )}

      {/* Button */}
      {/* Show the Selected Template */}
      {selectedCase && (
        <div
          className="p-2 text-text_color-secondary text-sm rounded-md hover:cursor-pointer hover:bg-bg_color-hover"
          onClick={handleButtonClick}
        >
          {selectedCase.template_type}
        </div>
      )}

      {/* Show the Create Case Button */}
      {!selectedCase && <IconButton icon={<FaPlus />} onClick={handleButtonClick} size={16} />}
    </>
  )
}

export default CreateCaseButton
