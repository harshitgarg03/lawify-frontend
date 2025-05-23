import { CaseTemplate } from '@models/case'
import { FaGavel, FaCircleCheck } from 'react-icons/fa6'
import { useChatTools } from '@hooks/useChatTools'

interface RenderCaseTemplatesProps {
  caseTemplates: CaseTemplate[]
  handleClose: () => void
}

const RenderCaseTemplates = ({ caseTemplates, handleClose }: RenderCaseTemplatesProps) => {
  const { selectedCase, setSelectedCase } = useChatTools()

  const handleClick = (template: CaseTemplate) => {
    if (selectedCase?.id === template.id) {
      setSelectedCase(null)
    } else {
      setSelectedCase(template)
    }
    handleClose()
  }

  return (
    <div className="flex flex-col">
      {caseTemplates.length > 0 &&
        caseTemplates?.map((template) => (
          <button
            className={`w-full text-left px-2 py-2 hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm`}
            onClick={() => handleClick(template)}
            aria-label={`Case template: ${template.template_type}`}
            key={template.id}
          >
            {/* Body of the template */}
            <div className="flex flex-row items-center">
              {/* Col 1 - Icon  */}
              <div className="mr-4 h-full">
                <FaGavel className=" w-6 h-6" />
              </div>

              {/* Col 2 - Template Text */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col w-full gap-1">
                  <div>{template.template_type}</div>
                  <div className="text-text_color-secondary overflow-hidden line-clamp-2">
                    {template.case_description}
                  </div>
                </div>
              </div>

              {/* Col 3 - Checkbox */}
              <div className="px-2 w-6 h-6 mr-2">
                {selectedCase?.id === template.id && (
                  <FaCircleCheck className="text-text_color-primary w-6 h-6" />
                )}
              </div>
            </div>
          </button>
        ))}
    </div>
  )
}

export default RenderCaseTemplates
