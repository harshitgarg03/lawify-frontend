import { CaseTemplate } from '@models/case'

interface RenderCaseTemplatesProps {
  caseTemplates: CaseTemplate[]
}

const RenderCaseTemplates = ({ caseTemplates }: RenderCaseTemplatesProps) => {
  return (
    <div className="flex flex-col">
      {caseTemplates?.map((template) => (
        <div key={template.id}>{template.template_type}</div>
      ))}
    </div>
  )
}

export default RenderCaseTemplates
