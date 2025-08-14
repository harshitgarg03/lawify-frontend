import { CalendarCase } from '../data/mockCalendarData'

// Simple Excel export with basic functionality to avoid complex styling issues
export const generateSimpleExcel = async (
  selectedDate: Date,
  cases: CalendarCase[],
  businessDate?: Date
) => {
  try {
    // Only run on client side
    if (typeof window === 'undefined') {
      throw new Error('Excel export can only run on client side')
    }

    console.log('Starting simple Excel generation...')

    // Try different import methods for xlsx
    let XLSX: any
    let saveAs: any

    try {
      // Method 1: Try direct import
      const xlsxModule = await import('xlsx')
      console.log('XLSX module structure:', Object.keys(xlsxModule))

      // Handle different export patterns
      if (xlsxModule.default && xlsxModule.default.utils) {
        XLSX = xlsxModule.default
        console.log('Using xlsxModule.default')
      } else if (xlsxModule.utils) {
        XLSX = xlsxModule
        console.log('Using xlsxModule directly')
      } else {
        // Try to access as namespace
        XLSX = xlsxModule
        console.log('Using xlsxModule as fallback')
      }

      console.log('XLSX object:', !!XLSX, !!XLSX?.utils)

      const fileSaverModule = await import('file-saver')
      saveAs = fileSaverModule.saveAs
      console.log('FileSaver imported successfully:', !!saveAs)
    } catch (importError) {
      console.error('Import error:', importError)
      throw new Error(`Failed to import dependencies: ${importError}`)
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

    // Create simple data array
    const worksheetData = [
      // Headers
      ['Serial Number', 'Name', 'Court Name', 'Causelist', 'Next Business Date']
    ]

    // Add case data
    cases.forEach((caseItem) => {
      const primaryPetitioner = caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'
      const courtName = 'District Court, Delhi'

      worksheetData.push([
        caseItem.cnr_number,
        primaryPetitioner,
        courtName,
        generateRandomCauselist(),
        businessDateString
      ])
    })

    console.log('Worksheet data prepared:', worksheetData.length, 'rows')

    // Create workbook and worksheet - basic approach
    let workbook: any
    let worksheet: any

    try {
      workbook = XLSX.utils.book_new()
      console.log('Workbook created successfully')

      worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
      console.log('Worksheet created successfully')

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Case Schedule')
      console.log('Worksheet added to workbook')
    } catch (sheetError) {
      console.error('Worksheet creation error:', sheetError)
      throw new Error(`Failed to create worksheet: ${sheetError}`)
    }

    // Generate Excel file - basic write
    let excelBuffer: any

    try {
      excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      })
      console.log('Excel buffer generated successfully')
    } catch (writeError) {
      console.error('Excel write error:', writeError)
      throw new Error(`Failed to write Excel file: ${writeError}`)
    }

    // Create and download file
    try {
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      const filename = `Case-Schedule-${formatDateForFilename(selectedDate)}.xlsx`
      console.log('Attempting to save file:', filename)

      saveAs(blob, filename)
      console.log('File saved successfully')

      return { success: true, filename }
    } catch (saveError) {
      console.error('File save error:', saveError)
      throw new Error(`Failed to save file: ${saveError}`)
    }
  } catch (error) {
    console.error('Simple Excel generation failed:', error)
    throw error
  }
}
