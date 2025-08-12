import { CalendarCase } from '../data/mockCalendarData'

export const generateCalendarPDF = async (selectedDate: Date, cases: CalendarCase[]) => {
  // Create a print-friendly HTML version
  const formatDate = (date: Date) => {
    // Format as dd-mm-yyyy
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const formatTime = (timeString?: string) => {
    if (!timeString) return 'Time not specified'
    try {
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    } catch {
      return timeString
    }
  }

  // Generate HTML content for PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Case Schedule - ${formatDate(selectedDate)}</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                line-height: 1.4;
                color: #1f2937;
                padding: 20px;
                background: white;
                font-size: 12px;
            }
            
            .header {
                text-align: center;
                border-bottom: 2px solid #2563eb;
                padding-bottom: 15px;
                margin-bottom: 20px;
            }
            
            .header h1 {
                font-size: 18px;
                font-weight: bold;
                color: #2563eb;
                margin-bottom: 8px;
            }
            
            .header .date-generated {
                font-size: 10px;
                color: #6b7280;
            }
            
            .case-item {
                border: 1px solid #e5e7eb;
                border-radius: 6px;
                padding: 12px;
                margin-bottom: 8px;
                page-break-inside: avoid;
                break-inside: avoid;
            }
            
            .case-header {
                display: flex;
                justify-content: space-between;
                align-items: start;
                margin-bottom: 8px;
                border-bottom: 1px solid #f3f4f6;
                padding-bottom: 6px;
            }
            
            .case-number {
                font-size: 13px;
                font-weight: 600;
                margin-bottom: 2px;
            }
            
            .cnr-number {
                font-size: 10px;
                color: #2563eb;
                font-family: monospace;
                font-weight: 500;
            }
            
            .case-type {
                font-size: 11px;
                color: #374151;
                font-weight: 500;
            }
            
            .parties {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
                margin-bottom: 8px;
            }
            
            .party-section h4 {
                font-size: 11px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 4px;
            }
            
            .party-item {
                margin-bottom: 3px;
                font-size: 10px;
            }
            
            .party-name {
                font-weight: 500;
                color: #1f2937;
            }
            
            .advocate-name {
                font-size: 9px;
                color: #6b7280;
                margin-left: 8px;
            }
            
            .hearing-details {
                background: #f9fafb;
                border-radius: 4px;
                padding: 6px;
                margin-bottom: 6px;
            }
            
            .hearing-details h4 {
                font-size: 10px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 4px;
            }
            
            .hearing-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 3px;
                font-size: 9px;
            }
            
            .hearing-purpose {
                font-weight: 500;
            }
            
            .hearing-time {
                color: #2563eb;
                font-weight: 500;
            }
            
            .judge-info {
                font-size: 9px;
                color: #6b7280;
                margin-top: 2px;
            }
            
            .orders-section {
                margin-top: 6px;
            }
            
            .orders-section h4 {
                font-size: 10px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 3px;
            }
            
            .order-info {
                font-size: 9px;
                color: #6b7280;
                line-height: 1.3;
            }
            
            .no-cases {
                text-align: center;
                padding: 30px 20px;
                color: #6b7280;
                font-size: 12px;
            }
            
            .footer {
                margin-top: 20px;
                padding-top: 10px;
                border-top: 1px solid #e5e7eb;
                text-align: center;
                font-size: 9px;
                color: #6b7280;
                line-height: 1.3;
            }
            
            @media print {
                body {
                    padding: 15px;
                    font-size: 11px;
                }
                
                .case-item {
                    page-break-inside: avoid;
                    break-inside: avoid;
                    margin-bottom: 6px;
                }
                
                .header {
                    margin-bottom: 15px;
                    padding-bottom: 10px;
                }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${formatDate(selectedDate)}</h1>
            <div class="date-generated">Generated on ${new Date().toLocaleString()}</div>
        </div>
        
        ${
          cases.length === 0
            ? `
            <div class="no-cases">
                <h3>No Cases Scheduled</h3>
                <p>No cases are scheduled for this date.</p>
            </div>
        `
            : `
            ${cases
              .map(
                (caseItem, index) => `
                <div class="case-item">
                    <div class="case-header">
                        <div>
                            <div class="case-number">Case #${index + 1}</div>
                            <div class="cnr-number">${caseItem.cnr_number}</div>
                        </div>
                        <div class="case-type">${caseItem.case_type}</div>
                    </div>
                    
                    <div class="parties">
                        <div class="party-section">
                            <h4>Petitioners</h4>
                            ${caseItem.petitioners
                              .map(
                                (petitioner) => `
                                <div class="party-item">
                                    <div class="party-name">${petitioner.party_name}</div>
                                    ${
                                      petitioner.advocate_name
                                        ? `<div class="advocate-name">Advocate: ${petitioner.advocate_name}</div>`
                                        : ''
                                    }
                                </div>
                            `
                              )
                              .join('')}
                        </div>
                        <div class="party-section">
                            <h4>Respondents</h4>
                            ${caseItem.respondents
                              .map(
                                (respondent) => `
                                <div class="party-item">
                                    <div class="party-name">${respondent.party_name}</div>
                                    ${
                                      respondent.advocate_name
                                        ? `<div class="advocate-name">Advocate: ${respondent.advocate_name}</div>`
                                        : ''
                                    }
                                </div>
                            `
                              )
                              .join('')}
                        </div>
                    </div>
                    
                    ${
                      caseItem.history.length > 0
                        ? `
                        <div class="hearing-details">
                            <h4>Hearing Details</h4>
                            ${caseItem.history
                              .map(
                                (hearing) => `
                                <div class="hearing-item">
                                    <span class="hearing-purpose">${hearing.purpose}</span>
                                    <span class="hearing-time">${formatTime(
                                      hearing.hearing_date
                                    )}</span>
                                </div>
                                ${
                                  hearing.judge
                                    ? `<div class="judge-info">Judge: ${hearing.judge}</div>`
                                    : ''
                                }
                            `
                              )
                              .join('')}
                        </div>
                    `
                        : ''
                    }
                    
                    ${
                      caseItem.orders.length > 0
                        ? `
                        <div class="orders-section">
                            <h4>Recent Orders</h4>
                            <div class="order-info">
                                Latest: ${new Date(
                                  caseItem.orders[caseItem.orders.length - 1].order_date
                                ).toLocaleDateString()} - 
                                ${caseItem.orders[
                                  caseItem.orders.length - 1
                                ].order_details.substring(0, 100)}...
                            </div>
                        </div>
                    `
                        : ''
                    }
                </div>
            `
              )
              .join('')}
        `
        }
        
        <div class="footer">
            <p>This document was generated automatically from the Case Management System.</p>
            <p>For official purposes, please verify details with the court registry.</p>
        </div>
    </body>
    </html>
  `

  // Create a new window for printing
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load, then trigger print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print()
        // Close the window after printing
        printWindow.onafterprint = () => {
          printWindow.close()
        }
      }, 500)
    }
  } else {
    throw new Error('Unable to open print window. Please allow pop-ups for this site.')
  }
}
