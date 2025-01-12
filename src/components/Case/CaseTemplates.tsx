import { CaseTemplate } from '@models/case'
import { FaGavel } from 'react-icons/fa6'

interface RenderCaseTemplatesProps {
  caseTemplates: CaseTemplate[]
}

const RenderCaseTemplates = ({ caseTemplates }: RenderCaseTemplatesProps) => {
  const handleClick = () => {
    console.log('clicked')
  }

  return (
    <div className="flex flex-col">
      {caseTemplates?.map((template) => (
        <button
          className={`w-full text-left px-2 py-2 hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm`}
          onClick={handleClick}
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
          </div>
        </button>
      ))}
    </div>
  )
}

export default RenderCaseTemplates
