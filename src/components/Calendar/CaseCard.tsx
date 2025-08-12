import React from 'react'
import { CalendarCase } from '../../data/mockCalendarData'

interface CaseCardProps {
  caseData: CalendarCase
}

export const CaseCard: React.FC<CaseCardProps> = ({ caseData }) => {
  const formatDate = (dateString: string) => {
    const parts = dateString.split('-')
    if (parts.length === 3) {
      return `${parts[0]}-${parts[1]}-${parts[2]}`
    }
    return dateString
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Court Name</span>
              <p className="text-sm font-semibold text-gray-900">{caseData.court_name}</p>
            </div>
            <div className="border-l border-gray-300 pl-4">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Court No.</span>
              <p className="text-sm font-semibold text-gray-900">{caseData.court_number}</p>
            </div>
            <div className="border-l border-gray-300 pl-4">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Case Date</span>
              <p className="text-sm font-semibold text-gray-900">
                {caseData.history[0]?.hearing_date || formatDate(caseData.filing_date)}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                caseData.case_stage === 'Under Trial'
                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                  : 'bg-green-100 text-green-800 border border-green-200'
              }`}
            >
              {caseData.case_stage}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start space-x-4">
          <div className="flex-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Filing Number</span>
            <p className="text-sm font-medium text-gray-900">{caseData.filing_number}</p>
          </div>
          <div className="flex-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">CNR Number</span>
            <p className="text-sm font-medium text-gray-900">{caseData.cnr_number}</p>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <div className="space-y-2">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Petitioner</span>
              <p className="text-sm font-medium text-gray-900">
                {caseData.petitioners[0]?.party_name || 'N/A'}
              </p>
              {caseData.petitioners[0]?.advocate_name && (
                <p className="text-xs text-gray-600">
                  Advocate: {caseData.petitioners[0].advocate_name}
                </p>
              )}
            </div>
            <div className="text-center">
              <span className="text-xs font-medium text-gray-400">VS</span>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Respondent</span>
              <p className="text-sm font-medium text-gray-900">
                {caseData.respondents[0]?.party_name || 'N/A'}
              </p>
              {caseData.respondents[0]?.advocate_name && (
                <p className="text-xs text-gray-600">
                  Advocate: {caseData.respondents[0].advocate_name}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <span className="text-xs text-gray-500 uppercase tracking-wide">Case Type</span>
            <p className="text-sm font-medium text-gray-900">{caseData.case_type}</p>
          </div>
          <div>
            <span className="text-xs text-gray-500 uppercase tracking-wide">Registration No.</span>
            <p className="text-sm font-medium text-gray-900">{caseData.registration_number}</p>
          </div>
        </div>

        {caseData.history[0] && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Judge</span>
              <p className="text-sm font-medium text-gray-900">{caseData.history[0].judge}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">Purpose</span>
              <p className="text-sm font-medium text-gray-900">{caseData.history[0].purpose}</p>
            </div>
          </div>
        )}

        {caseData.acts && caseData.acts.length > 0 && (
          <div className="pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Acts</span>
            <div className="mt-1 space-y-1">
              {caseData.acts.map((act, index) => (
                <p key={index} className="text-sm text-gray-700">
                  {act.act_name} - {act.section}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
