import { CalendarCase } from '../data/mockCalendarData'

export const generateCalendarPDF = async (selectedDate: Date, cases: CalendarCase[]) => {
  // Create a print-friendly HTML version
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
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
                line-height: 1.6;
                color: #1f2937;
                padding: 40px;
                background: white;
            }
            
            .header {
                text-align: center;
                border-bottom: 3px solid #2563eb;
                padding-bottom: 30px;
                margin-bottom: 40px;
            }
            
            .header h1 {
                font-size: 28px;
                font-weight: bold;
                color: #2563eb;
                margin-bottom: 10px;
            }
            
            .header .date-generated {
                font-size: 12px;
                color: #6b7280;
            }
            
            .stats {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 20px;
                margin-bottom: 40px;
            }
            
            .stat-card {
                background: #f8fafc;
                padding: 20px;
                border-radius: 8px;
                text-align: center;
                border: 1px solid #e5e7eb;
            }
            
            .stat-number {
                font-size: 24px;
                font-weight: bold;
                color: #2563eb;
            }
            
            .stat-label {
                font-size: 12px;
                color: #6b7280;
                margin-top: 5px;
            }
            
            .case-item {
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                padding: 30px;
                margin-bottom: 30px;
                page-break-inside: avoid;
            }
            
            .case-header {
                display: flex;
                justify-content: space-between;
                align-items: start;
                margin-bottom: 20px;
                border-bottom: 1px solid #f3f4f6;
                padding-bottom: 15px;
            }
            
            .case-number {
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 5px;
            }
            
            .cnr-number {
                font-size: 12px;
                color: #2563eb;
                font-family: monospace;
                font-weight: 500;
            }
            
            .case-type {
                font-size: 14px;
                color: #374151;
                font-weight: 500;
            }
            
            .parties {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 30px;
                margin-bottom: 20px;
            }
            
            .party-section h4 {
                font-size: 14px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 10px;
            }
            
            .party-item {
                margin-bottom: 8px;
                font-size: 13px;
            }
            
            .party-name {
                font-weight: 500;
                color: #1f2937;
            }
            
            .advocate-name {
                font-size: 11px;
                color: #6b7280;
                margin-left: 10px;
            }
            
            .hearing-details {
                background: #f9fafb;
                border-radius: 6px;
                padding: 15px;
                margin-bottom: 15px;
            }
            
            .hearing-details h4 {
                font-size: 13px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 8px;
            }
            
            .hearing-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
                font-size: 12px;
            }
            
            .hearing-purpose {
                font-weight: 500;
            }
            
            .hearing-time {
                color: #2563eb;
                font-weight: 500;
            }
            
            .judge-info {
                font-size: 11px;
                color: #6b7280;
                margin-top: 4px;
            }
            
            .orders-section {
                margin-top: 15px;
            }
            
            .orders-section h4 {
                font-size: 13px;
                font-weight: 600;
                color: #374151;
                margin-bottom: 8px;
            }
            
            .order-info {
                font-size: 11px;
                color: #6b7280;
                line-height: 1.4;
            }
            
            .no-cases {
                text-align: center;
                padding: 60px 20px;
                color: #6b7280;
            }
            
            .footer {
                margin-top: 60px;
                padding-top: 30px;
                border-top: 1px solid #e5e7eb;
                text-align: center;
                font-size: 11px;
                color: #6b7280;
                line-height: 1.5;
            }
            
            @media print {
                body {
                    padding: 20px;
                }
                
                .case-item {
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${formatDate(selectedDate)}</h1>
            <div class="date-generated">Generated on ${new Date().toLocaleString()}</div>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">${cases.length}</div>
                <div class="stat-label">Total Cases</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${cases.filter(c => c.orders.length > 0).length}</div>
                <div class="stat-label">With Orders</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${cases.filter(c => c.history.some(h => h.hearing_date === selectedDate.toISOString().split('T')[0])).length}</div>
                <div class="stat-label">Hearings Today</div>
            </div>
        </div>
        
        ${cases.length === 0 ? `
            <div class="no-cases">
                <h3>No Cases Scheduled</h3>
                <p>No cases are scheduled for this date.</p>
            </div>
        ` : `
            ${cases.map((caseItem, index) => `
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
                            ${caseItem.petitioners.map(petitioner => `
                                <div class="party-item">
                                    <div class="party-name">${petitioner.party_name}</div>
                                    ${petitioner.advocate_name ? `<div class="advocate-name">Advocate: ${petitioner.advocate_name}</div>` : ''}
                                </div>
                            `).join('')}
                        </div>
                        <div class="party-section">
                            <h4>Respondents</h4>
                            ${caseItem.respondents.map(respondent => `
                                <div class="party-item">
                                    <div class="party-name">${respondent.party_name}</div>
                                    ${respondent.advocate_name ? `<div class="advocate-name">Advocate: ${respondent.advocate_name}</div>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    ${caseItem.history.length > 0 ? `
                        <div class="hearing-details">
                            <h4>Hearing Details</h4>
                            ${caseItem.history.map(hearing => `
                                <div class="hearing-item">
                                    <span class="hearing-purpose">${hearing.purpose}</span>
                                    <span class="hearing-time">${formatTime(hearing.hearing_date)}</span>
                                </div>
                                ${hearing.judge ? `<div class="judge-info">Judge: ${hearing.judge}</div>` : ''}
                            `).join('')}
                        </div>
                    ` : ''}
                    
                    ${caseItem.orders.length > 0 ? `
                        <div class="orders-section">
                            <h4>Recent Orders</h4>
                            <div class="order-info">
                                Latest: ${new Date(caseItem.orders[caseItem.orders.length - 1].order_date).toLocaleDateString()} - 
                                ${caseItem.orders[caseItem.orders.length - 1].order_details.substring(0, 100)}...
                            </div>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        `}
        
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