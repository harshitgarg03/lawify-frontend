import { mockApiResponse } from './mockCaseData'

export interface CalendarCase {
  id: number
  cnr_number: string
  case_type: string
  filing_number: string
  filing_date: string
  registration_number: string
  registration_date: string
  case_stage: string
  court_name: string
  court_number: string
  user_id: string
  created_at: string
  updated_at: string
  petitioners: Array<{
    party_name: string
    advocate_name: string
  }>
  respondents: Array<{
    party_name: string
    advocate_name: string
  }>
  acts: Array<{
    act_name: string
    section: string
  }>
  history: Array<{
    judge: string
    purpose: string
    hearing_date: string
    business_date: string
  }>
  orders: Array<{
    order_date: string
    order_details: string
    order_number: string
    file_url: string
    is_downloaded: boolean
  }>
  ia_statuses: unknown[]
  transfers: unknown[]
}

const generateRandomDate = (start: Date, end: Date): string => {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return date.toISOString().split('T')[0]
}

const generateRandomCNR = (index: number): string => {
  const states = ['PBBT', 'DLHT', 'KACT', 'MHMT', 'GUJR']
  const state = states[Math.floor(Math.random() * states.length)]
  const year = new Date().getFullYear()
  return `${state}${String(index).padStart(6, '0')}${year}`
}

const caseTypes = [
  'CRL.A - CRIMINAL APPEAL',
  'EXE - EXECUTION',
  'CRL.M.C - CRIMINAL MISC',
  'CS - CIVIL SUIT',
  'CRL.REV - CRIMINAL REVISION',
  'FA - FIRST APPEAL',
  'SA - SECOND APPEAL',
  'CRL.P - CRIMINAL PETITION'
]

const petitionerNames = [
  'John Doe',
  'Jane Smith',
  'Michael Johnson',
  'Sarah Wilson',
  'David Brown',
  'Emily Davis',
  'Robert Miller',
  'Lisa Anderson',
  'James Taylor',
  'Maria Garcia',
  'William Martinez',
  'Jennifer Lopez'
]

const respondentNames = [
  'ABC Corporation',
  'XYZ Industries',
  'State of Punjab',
  'Union of India',
  'City Municipal Corporation',
  'Banking Solutions Ltd',
  'Tech Innovations Inc',
  'Healthcare Systems',
  'Education Board',
  'Transport Authority'
]

const advocateNames = [
  'Advocate Smith',
  'Advocate Johnson',
  'Advocate Brown',
  'Advocate Davis',
  'Advocate Wilson',
  'Advocate Taylor',
  'Advocate Anderson',
  'Advocate Martinez',
  'Advocate Garcia',
  'Advocate Lopez',
  'Advocate Miller',
  'Advocate Moore'
]

const judges = [
  'Hon. Justice Kumar',
  'Hon. Justice Sharma',
  'Hon. Justice Singh',
  'Hon. Justice Patel',
  'Hon. Justice Gupta',
  'Hon. Justice Verma'
]

const acts = [
  { act_name: 'Contract Act', section: 'Section 73' },
  { act_name: 'Indian Penal Code', section: 'Section 420' },
  { act_name: 'Code of Criminal Procedure', section: 'Section 482' },
  { act_name: 'Civil Procedure Code', section: 'Order 21 Rule 30' },
  { act_name: 'Motor Vehicle Act', section: 'Section 166' },
  { act_name: 'Companies Act', section: 'Section 447' }
]

const purposes = [
  'First Hearing',
  'Arguments',
  'Cross Examination',
  'Final Arguments',
  'Judgment',
  'Next Date',
  'Evidence',
  'Document Submission'
]

const generateMockCase = (id: number, targetDate?: string): CalendarCase => {
  const baseDate = targetDate ? new Date(targetDate) : new Date()
  const startDate = new Date(baseDate.getTime() - 60 * 24 * 60 * 60 * 1000) // 60 days before for filing

  // Ensure the hearing date is EXACTLY the target date
  const hearingDate = targetDate || baseDate.toISOString().split('T')[0]

  const filingDate = generateRandomDate(startDate, baseDate)
  const registrationDate = filingDate

  return {
    id,
    cnr_number: generateRandomCNR(id),
    case_type: caseTypes[Math.floor(Math.random() * caseTypes.length)],
    filing_number: `${Math.floor(Math.random() * 999) + 1}/2025`,
    filing_date: filingDate.split('-').reverse().join('-'),
    registration_number: `${Math.floor(Math.random() * 999) + 1}/2025`,
    registration_date: registrationDate.split('-').reverse().join('-'),
    case_stage: Math.random() > 0.5 ? 'Under Trial' : 'Disposed',
    court_name: 'District Court',
    court_number: String(Math.floor(Math.random() * 5) + 1),
    user_id: 'user_123',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    petitioners: [
      {
        party_name: petitionerNames[Math.floor(Math.random() * petitionerNames.length)],
        advocate_name: advocateNames[Math.floor(Math.random() * advocateNames.length)]
      }
    ],
    respondents: [
      {
        party_name: respondentNames[Math.floor(Math.random() * respondentNames.length)],
        advocate_name: advocateNames[Math.floor(Math.random() * advocateNames.length)]
      }
    ],
    acts: [acts[Math.floor(Math.random() * acts.length)]],
    history: [
      {
        judge: judges[Math.floor(Math.random() * judges.length)],
        purpose: purposes[Math.floor(Math.random() * purposes.length)],
        hearing_date: hearingDate,
        business_date: hearingDate
      }
    ],
    orders: [
      {
        order_date: generateRandomDate(new Date(filingDate), new Date(hearingDate)),
        order_details: `Order for ${purposes[
          Math.floor(Math.random() * purposes.length)
        ].toLowerCase()} scheduled for next hearing.`,
        order_number: `ORD/${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}/2024`,
        file_url: 'https://www.princexml.com/samples/newsletter/drylab.pdf',
        is_downloaded: Math.random() > 0.5
      }
    ],
    ia_statuses: [],
    transfers: []
  }
}

export const generateCasesForDate = (date: Date, count = 5): CalendarCase[] => {
  const dateString = date.toISOString().split('T')[0]
  return Array.from({ length: count }, (_, i) => generateMockCase(i + 1, dateString))
}

export const generateCasesForDateRange = (
  startDate: Date,
  endDate: Date
): Record<string, CalendarCase[]> => {
  const cases: Record<string, CalendarCase[]> = {}
  const currentDate = new Date(startDate)
  let caseId = 1

  while (currentDate <= endDate) {
    const dateString = currentDate.toISOString().split('T')[0]
    const casesForDay = Math.floor(Math.random() * 8) + 1 // 1-8 cases per day

    cases[dateString] = Array.from({ length: casesForDay }, () =>
      generateMockCase(caseId++, dateString)
    )

    currentDate.setDate(currentDate.getDate() + 1)
  }

  return cases
}

export const mockCalendarData = {
  generateCasesForDate,
  generateCasesForDateRange,
  sampleCase: mockApiResponse.case as CalendarCase
}
