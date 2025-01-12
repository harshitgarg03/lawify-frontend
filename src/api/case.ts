import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

const API_BASE_URL = getAPIBaseURL()

interface CaseTemplate {
  id: number
  template_type: string
  case_description: string
}

export const getCaseTemplates = async (): Promise<CaseTemplate[]> => {
  try {
    const response = await axios.get<CaseTemplate[]>(`${API_BASE_URL}/case-templates`)
    const templates = response.data
    return templates
  } catch (error) {
    console.error('Error fetching case templates:', error)
    throw error
  }
}

export const useCaseTemplates = () => {
  const query = useQuery({
    queryKey: ['case-templates'],
    queryFn: getCaseTemplates
  })
  return query
}
