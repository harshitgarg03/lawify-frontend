import { useQuery } from '@tanstack/react-query'
import { publicClient, ApiError } from './client'
import { CaseTemplate } from '@models/case'

export const getCaseTemplates = async (): Promise<CaseTemplate[]> => {
  try {
    const response = await publicClient.get<{ templates: CaseTemplate[] }>('/case-templates/')
    const templates = response?.data?.templates || []
    return templates
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching case templates:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}

export const useCaseTemplates = () => {
  const query = useQuery({
    queryKey: ['case-templates'],
    queryFn: getCaseTemplates
  })
  return query
}
