import { CalendarCase } from '../data/mockCalendarData'

// Direct Excel export using a more stable approach
export const generateDirectExcel = async (
  selectedDate: Date,
  cases: CalendarCase[],
  businessDate?: Date
) => {
  try {
    console.log('Starting direct Excel export...')

    // Check if we're on client side
    if (typeof window === 'undefined') {
      throw new Error('Excel export must run on client side')
    }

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
        'Witness Examination'
      ]
      return causelists[Math.floor(Math.random() * causelists.length)]
    }

    // Import libraries using require approach in try-catch
    let XLSX: any
    let saveAs: any

    // Try requiring directly first
    try {
      // This approach sometimes works better in Next.js
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const xlsx = require('xlsx')
        XLSX = xlsx
        console.log('XLSX loaded via require:', !!XLSX?.utils)
      }

      // Import file-saver
      const { saveAs: fileSaver } = await import('file-saver')
      saveAs = fileSaver
      console.log('FileSaver loaded:', !!saveAs)
    } catch (requireError) {
      console.log('Require method failed, trying dynamic import...')

      // Fallback to dynamic import
      try {
        const xlsxModule = await import('xlsx')
        XLSX = xlsxModule

        const fileSaverModule = await import('file-saver')
        saveAs = fileSaverModule.saveAs

        console.log('Dynamic import successful:', !!XLSX?.utils, !!saveAs)
      } catch (importError) {
        console.error('Both require and import failed:', { requireError, importError })
        throw new Error('Failed to load Excel libraries')
      }
    }

    // Verify we have the required functions
    if (!XLSX || !XLSX.utils || !saveAs) {
      throw new Error('Excel libraries not properly loaded')
    }

    // Create data array
    const data = [
      // Headers
      ['Serial Number', 'Name', 'Court Name', 'Causelist', 'Next Business Date']
    ]

    // Add case rows
    cases.forEach((caseItem) => {
      const primaryPetitioner = caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'
      const courtName = 'District Court, Delhi'

      data.push([
        caseItem.cnr_number,
        primaryPetitioner,
        courtName,
        generateRandomCauselist(),
        businessDateString
      ])
    })

    console.log('Data prepared, creating workbook...')

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.aoa_to_sheet(data)

    console.log('Worksheet created, adding to workbook...')

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Case Schedule')

    console.log('Creating Excel file...')

    // Write the file
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    })

    console.log('Creating blob...')

    // Create blob
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })

    const filename = `Case-Schedule-${formatDateForFilename(selectedDate)}.xlsx`

    console.log('Saving file:', filename)

    // Save file
    saveAs(blob, filename)

    console.log('Direct Excel export completed successfully!')

    return { success: true, filename }
  } catch (error) {
    console.error('Direct Excel export failed:', error)

    // Provide detailed error information
    const errorDetails = {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      timestamp: new Date().toISOString()
    }

    console.error('Error details:', errorDetails)
    throw error
  }
}
