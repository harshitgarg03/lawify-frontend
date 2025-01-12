import { useMessages } from '@hooks/useMessages'
import { CaseTemplate } from '@models/case'
import { FaGavel, FaCircleCheck } from 'react-icons/fa6'

interface RenderCaseTemplatesProps {
  caseTemplates: CaseTemplate[]
  handleClose: () => void
}

const RenderCaseTemplates = ({ caseTemplates, handleClose }: RenderCaseTemplatesProps) => {
  const { selectedTemplate, setSelectedTemplate } = useMessages()

  const handleClick = (templateId: number) => {
    if (selectedTemplate === templateId) {
      setSelectedTemplate(null)
    } else {
      setSelectedTemplate(templateId)
    }
    handleClose()
  }

  return (
    <div className="flex flex-col">
      {caseTemplates?.map((template) => (
        <button
          className={`w-full text-left px-2 py-2 hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm           }`}
          onClick={() => handleClick(template.id)}
          aria-label={`Case template: ${template.template_type}`}
          key={template.id}
        >
          {/* Body of the template */}
          <div className="flex flex-row items-center">
            {/* Col 1 - Icon  */}
            <div className="mr-4 h-full">
              <FaGavel className="text-text_color-tertiary w-6 h-6" />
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
              {selectedTemplate === template.id && (
                <FaCircleCheck className="text-text_color-tertiary w-6 h-6" />
              )}
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}

export default RenderCaseTemplates
