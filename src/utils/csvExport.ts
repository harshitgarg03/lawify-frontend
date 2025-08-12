import { CalendarCase } from '../data/mockCalendarData'

// CSV export as a fallback if Excel has issues
export const generateCalendarCSV = (
  selectedDate: Date,
  cases: CalendarCase[],
  businessDate?: Date
): void => {
  try {
    // Format business date if provided
    const businessDateString = businessDate ? formatDateForFilename(businessDate) : ''

    // Generate random causelist entries
    const generateRandomCauselist = (): string => {
      const causelists = [
        'Final Arguments',
        'Evidence Recording',
        'Cross Examination',
        'Document Submission',
        'Witness Examination',
        'Interim Application',
        'Status Report',
        'Compliance Verification',
        'Settlement Discussion',
        'Pre-trial Conference'
      ]
      return causelists[Math.floor(Math.random() * causelists.length)]
    }

    // Create CSV header
    const headers = ['Serial Number', 'Name', 'Court Name', 'Causelist', 'Next Business Date']

    // Create CSV rows
    const rows = cases.map((caseItem) => {
      const primaryPetitioner = caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'
      const courtName = 'District Court, Delhi'

      return [
        caseItem.cnr_number,
        primaryPetitioner,
        courtName,
        generateRandomCauselist(),
        businessDateString
      ]
    })

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n')

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `Case-Schedule-${formatDateForFilename(selectedDate)}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    console.log('CSV file generated successfully')
  } catch (error) {
    console.error('Error generating CSV file:', error)
    throw new Error('Failed to generate CSV file. Please try again.')
  }
}

// Format date for filename
const formatDateForFilename = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}
