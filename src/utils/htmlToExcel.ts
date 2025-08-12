import { CalendarCase } from '../data/mockCalendarData'

// Simple HTML to Excel export - works without complex dependencies
export const generateHTMLExcel = (
  selectedDate: Date,
  cases: CalendarCase[],
  businessDate?: Date
): void => {
  try {
    // Format business date if provided
    const formatDateForFilename = (date: Date): string => {
      const day = date.getDate().toString().padStart(2, '0')
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const year = date.getFullYear()
      return `${day}-${month}-${year}`
    }

    const businessDateString = businessDate ? formatDateForFilename(businessDate) : ''

    // Generate random causelist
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

    // Create HTML table that Excel can open
    const htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <title>Case Schedule - ${formatDateForFilename(selectedDate)}</title>
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #2563EB; color: white; font-weight: bold; }
            .cnr { font-family: monospace; }
          </style>
        </head>
        <body>
          <h2>Case Schedule - ${formatDateForFilename(selectedDate)}</h2>
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Name</th>
                <th>Court Name</th>
                <th>Causelist</th>
                <th>Next Business Date</th>
              </tr>
            </thead>
            <tbody>
              ${cases
                .map((caseItem) => {
                  const primaryPetitioner =
                    caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'
                  const courtName = 'District Court, Delhi'

                  return `
                  <tr>
                    <td class="cnr">${caseItem.cnr_number}</td>
                    <td>${primaryPetitioner}</td>
                    <td>${courtName}</td>
                    <td>${generateRandomCauselist()}</td>
                    <td>${businessDateString}</td>
                  </tr>
                `
                })
                .join('')}
            </tbody>
          </table>
        </body>
      </html>
    `

    // Create blob with Excel MIME type
    const blob = new Blob([htmlContent], {
      type: 'application/vnd.ms-excel;charset=utf-8'
    })

    // Create download link
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', `Case-Schedule-${formatDateForFilename(selectedDate)}.xls`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // Clean up
    URL.revokeObjectURL(url)

    console.log('HTML Excel file generated successfully')
  } catch (error) {
    console.error('Error generating HTML Excel file:', error)
    throw new Error('Failed to generate Excel file. Please try again.')
  }
}
