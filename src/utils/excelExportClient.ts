import { CalendarCase } from '../data/mockCalendarData'

// Excel table row interface based on specified columns
export interface ExcelTableRow {
  serialNumber: string // CNR Number
  name: string // Party name
  courtName: string
  causelist: string // Random string for now
  nextBusinessDate: string // Empty but editable
}

// Generate random causelist entries for demonstration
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

// Convert calendar cases to Excel table rows
const convertCasesToExcelRows = (cases: CalendarCase[], businessDate?: Date): ExcelTableRow[] => {
  // Format business date if provided
  const businessDateString = businessDate ? formatDateForFilename(businessDate) : ''

  return cases.map((caseItem) => {
    // Get primary petitioner name
    const primaryPetitioner = caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'

    // Use mock court name for now (can be made dynamic later)
    const courtName = 'District Court, Delhi'

    return {
      serialNumber: caseItem.cnr_number,
      name: primaryPetitioner,
      courtName: courtName,
      causelist: generateRandomCauselist(),
      nextBusinessDate: businessDateString // Use provided business date or empty
    }
  })
}

// Format date for filename
const formatDateForFilename = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

// Client-side Excel export function using dynamic import
export const generateCalendarExcelClient = async (
  selectedDate: Date,
  cases: CalendarCase[],
  businessDate?: Date
) => {
  try {
    // Only run on client side
    if (typeof window === 'undefined') {
      throw new Error('Excel export can only run on client side')
    }

    // Dynamic import of xlsx and file-saver
    const [xlsxModule, fileSaverModule] = await Promise.all([import('xlsx'), import('file-saver')])

    // Handle different export structures
    const XLSX = xlsxModule.default || xlsxModule
    const { saveAs } = fileSaverModule

    // Convert cases to Excel table rows
    const tableRows = convertCasesToExcelRows(cases, businessDate)

    // Create worksheet data with headers
    const worksheetData = [
      // Table headers
      ['Serial Number', 'Name', 'Court Name', 'Causelist', 'Next Business Date'],
      // Table rows
      ...tableRows.map((row) => [
        row.serialNumber,
        row.name,
        row.courtName,
        row.causelist,
        row.nextBusinessDate
      ])
    ]

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

    // Set column widths for better readability
    const columnWidths = [
      { wch: 20 }, // Serial Number
      { wch: 25 }, // Name
      { wch: 20 }, // Court Name
      { wch: 18 }, // Causelist
      { wch: 18 } // Next Business Date
    ]
    worksheet['!cols'] = columnWidths

    // Style the header row
    const headerCells = ['A1', 'B1', 'C1', 'D1', 'E1']
    headerCells.forEach((cellAddress) => {
      if (!worksheet[cellAddress]) worksheet[cellAddress] = {}
      worksheet[cellAddress].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '2563EB' } }, // Blue background
        alignment: { horizontal: 'center', vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } }
        }
      }
    })

    // Add borders to data cells
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:E1')
    for (let row = range.s.r + 1; row <= range.e.r; row++) {
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col })
        if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: '' }
        worksheet[cellAddress].s = {
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          }
        }
      }
    }

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Case Schedule')

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
      cellStyles: true
    })

    // Create blob and download
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })

    const filename = `Case-Schedule-${formatDateForFilename(selectedDate)}.xlsx`
    saveAs(blob, filename)

    return { success: true, filename }
  } catch (error) {
    console.error('Error generating Excel file:', error)
    throw new Error(
      `Failed to generate Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

// Export interface for external use
export interface ExcelExportResult {
  success: boolean
  filename?: string
  error?: string
}
