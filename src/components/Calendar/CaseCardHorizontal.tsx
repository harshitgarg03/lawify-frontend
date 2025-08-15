import React from 'react'
import { CalendarCase } from '../../data/mockCalendarData'

interface CaseCardHorizontalProps {
  caseData: CalendarCase
}

export const CaseCardHorizontal: React.FC<CaseCardHorizontalProps> = ({ caseData }) => {
  const formatDate = (dateString: string) => {
    const parts = dateString.split('-')
    if (parts.length === 3) {
      return `${parts[0]}-${parts[1]}-${parts[2]}`
    }
    return dateString
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className="grid grid-cols-[200px_250px_250px_1fr_250px] gap-1 p-6">
        {/* Column 1 - Court Info & Status */}
        <div className="flex flex-col justify-between">
          <div className="space-y-3">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Court Type</span>
              <p className="text-sm font-semibold text-gray-900 truncate">{caseData.court_name}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Case Date</span>
              <p className="text-sm font-semibold text-gray-900">
                {caseData.history[0]?.hearing_date || formatDate(caseData.filing_date)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                caseData.case_stage === 'Under Trial'
                  ? 'bg-yellow-100 text-yellow-800'
                  : caseData.case_stage === 'Ex-Parte Evidence'
                  ? 'bg-blue-100 text-blue-800'
                  : caseData.case_stage === 'Vakalat / Memo of Appearance'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-green-100 text-green-800'
              }`}
            >
              {caseData.case_stage}
            </span>
          </div>
        </div>

        {/* Column 2 - Case Numbers */}
        <div>
          <div className="space-y-3 h-full">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Filing Number</span>
              <p className="text-sm font-medium text-gray-900 truncate">{caseData.filing_number}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">CNR Number</span>
              <p className="text-sm font-medium text-gray-900 truncate">{caseData.cnr_number}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">
                Registration No.
              </span>
              <p className="text-sm font-medium text-gray-900 truncate">
                {caseData.registration_number}
              </p>
            </div>
          </div>
        </div>

        {/* Column 3 - Additional Info */}
        <div>
          <div className="space-y-3 h-full">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Case Type</span>
              <p className="text-sm font-medium text-gray-900 truncate">{caseData.case_type}</p>
            </div>
            {caseData.history[0] ? (
              <>
                <div>
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Judge</span>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {caseData.history[0].judge}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Purpose</span>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {caseData.history[0].purpose}
                  </p>
                </div>
              </>
            ) : (
              <div className="h-full" />
            )}
          </div>
        </div>

        {/* Column 4 - Parties (Petitioner vs Respondent) */}
        <div>
          <div className="h-full text-center">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Parties</span>
            <div className="mt-1 space-y-2">
              <div>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {caseData.petitioners[0]?.party_name || 'N/A'}
                </p>
                {caseData.petitioners[0]?.advocate_name && (
                  <p className="text-xs text-gray-600 truncate">
                    Adv: {caseData.petitioners[0].advocate_name}
                  </p>
                )}
              </div>
              <div className="py-1">
                <span className="text-xs font-semibold text-gray-500">VS</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {caseData.respondents[0]?.party_name || 'N/A'}
                </p>
                {caseData.respondents[0]?.advocate_name && (
                  <p className="text-xs text-gray-600 truncate">
                    Adv: {caseData.respondents[0].advocate_name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 5 - Acts */}
        <div>
          <div className="h-full">
            {caseData.acts && caseData.acts.length > 0 ? (
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Acts</span>
                <div className="mt-1 space-y-1">
                  {caseData.acts.map((act, index) => (
                    <p key={index} className="text-sm text-gray-700 break-words">
                      {act.act_name} - {act.section}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-gray-400 uppercase tracking-wide">No Acts</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
