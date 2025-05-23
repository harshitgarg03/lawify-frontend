import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'
import { CaseTemplate } from '@models/case'

const API_BASE_URL = getAPIBaseURL()

export const getCaseTemplates = async (): Promise<CaseTemplate[]> => {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      accept: 'application/json'
    }

    const response = await axios.get<{ templates: CaseTemplate[] }>(
      `${API_BASE_URL}/case-templates/`,
      { headers }
    )

    const templates = response?.data?.templates || []
    console.log('templates are ', templates)
    return templates
  } catch (error) {
    console.error('Error fetching case templates:', error)
    if (axios.isAxiosError(error)) {
      console.error('Case templates error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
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
