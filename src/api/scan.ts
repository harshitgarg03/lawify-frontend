import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

const API_BASE_URL = getAPIBaseURL()

interface ProcessDocumentsRequest {
  conversation_id: number
  document_ids: number[]
  question: string
  sender_id: string
}

interface ProcessDocumentsResponse {
  conversation_id: number
  question: string
  responses: {
    id: number
    answer: string
  }[]
}

export interface ScanSheet {
  conversation_id: number
  name: string
  created_at: string
  updated_at: string
}

export const listScanSheets = async (
  senderId: number,
  accessToken?: string
): Promise<ScanSheet[]> => {
  try {
    if (!senderId || parseInt(senderId.toString()) == 0) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<ScanSheet[]>(`${API_BASE_URL}/vault/conversations`, {
      params: {
        sender_id: senderId.toString()
      },
      headers
    })
    return response.data
  } catch (error) {
    console.error('Error fetching scan sheets:', error)
    return []
  }
}

export const useScanSheets = (senderId: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['scan-sheets', senderId, accessToken],
    queryFn: () => listScanSheets(senderId, accessToken),
    enabled: senderId > 0 && !!accessToken // Only fetch if we have a valid sender ID and access token
  })

  return query
}

export const processDocuments = async (
  params: ProcessDocumentsRequest,
  accessToken?: string
): Promise<ProcessDocumentsResponse> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<ProcessDocumentsResponse>(
      `${API_BASE_URL}/vault/process-documents`,
      params,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error processing documents:', error)
    throw error
  }
}

export interface ScanSheetGroups {
  [key: number]: {
    name: string
    scanSheets: ScanSheet[]
  }
}

export const categorizeScanSheets = (scanSheets: ScanSheet[]): ScanSheetGroups => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const pastWeekDate = new Date(today)
  pastWeekDate.setDate(pastWeekDate.getDate() - 7)
  const pastMonthDate = new Date(today)
  pastMonthDate.setDate(pastMonthDate.getDate() - 30)

  const categorized: ScanSheetGroups = {
    1: {
      name: 'today',
      scanSheets: []
    },
    2: {
      name: 'yesterday',
      scanSheets: []
    },
    3: {
      name: 'past week',
      scanSheets: []
    },
    4: {
      name: 'past month',
      scanSheets: []
    }
  }

  const yearMap: Record<string, number> = {}

  scanSheets.forEach((sheet) => {
    const sheetDate = new Date(sheet.updated_at)
    const sheetDayStart = new Date(
      sheetDate.getFullYear(),
      sheetDate.getMonth(),
      sheetDate.getDate()
    )

    if (sheetDayStart.getTime() === today.getTime()) {
      categorized[1].scanSheets.push(sheet)
    } else if (sheetDayStart.getTime() === yesterday.getTime()) {
      categorized[2].scanSheets.push(sheet)
    } else if (sheetDate >= pastWeekDate && sheetDate < yesterday) {
      categorized[3].scanSheets.push(sheet)
    } else if (sheetDate >= pastMonthDate && sheetDate < pastWeekDate) {
      categorized[4].scanSheets.push(sheet)
    } else {
      const year = sheetDate.getFullYear().toString()
      if (!yearMap[year]) {
        yearMap[year] = Object.keys(categorized).length + 1
        categorized[yearMap[year]] = {
          name: year,
          scanSheets: []
        }
      }
      categorized[yearMap[year]].scanSheets.push(sheet)
    }
  })

  // Sort scan sheets within each category by updated_at (newest first)
  const sortByDate = (a: ScanSheet, b: ScanSheet) =>
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()

  // Sort all categories
  Object.values(categorized).forEach((group) => {
    group.scanSheets.sort(sortByDate)
  })

  // Remove empty categories
  Object.keys(categorized).forEach((key) => {
    const index = parseInt(key)
    if (categorized[index].scanSheets.length === 0) {
      delete categorized[index]
    }
  })

  return categorized
}

interface ScanSheetDetails {
  conversation_id: number
  questions: {
    id: string
    text: string
    answers: {
      id: number
      answer: string
    }[]
  }[]
}

export const getScanSheetDetails = async (
  conversationId: number,
  accessToken?: string
): Promise<ScanSheetDetails> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<ScanSheetDetails>(
      `${API_BASE_URL}/vault/conversation-details`,
      {
        params: {
          conversation_id: conversationId
        },
        headers
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching scan sheet details:', error)
    throw error
  }
}

export const useScanSheetDetails = (conversationId: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['scan-sheet-details', conversationId, accessToken],
    queryFn: () => getScanSheetDetails(conversationId, accessToken),
    enabled: conversationId > 0 && !!accessToken // Only fetch if we have a valid conversation ID and access token
  })

  return query
}

interface ConversationDocuments {
  document_ids: number[]
}

export const getConversationDocuments = async (
  conversationId: number,
  accessToken?: string
): Promise<number[]> => {
  try {
    if (conversationId === 0) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<ConversationDocuments>(
      `${API_BASE_URL}/vault/conversation/${conversationId}/documents`,
      { headers }
    )
    return response.data.document_ids
  } catch (error) {
    console.error('Error fetching conversation documents:', error)
    return []
  }
}

export const useConversationDocuments = (conversationId: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['conversation-documents', conversationId, accessToken],
    queryFn: () => getConversationDocuments(conversationId, accessToken),
    enabled: conversationId > 0 && !!accessToken // Only fetch if we have a valid conversation ID and access token
  })

  return query
}
