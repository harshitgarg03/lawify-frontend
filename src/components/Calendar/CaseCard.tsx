import React from 'react'
import { Scale, User, FileText, MapPin, Clock } from 'lucide-react'
import type { CaseData } from '../../api/calendar'

interface CaseCardProps {
  caseData: CaseData
}

export const CaseCard: React.FC<CaseCardProps> = ({ caseData }) => {
  const formatParties = (parties: string) => {
    if (!parties) return 'Not specified'
    const maxLength = 80
    return parties.length > maxLength ? `${parties.substring(0, maxLength)}...` : parties
  }

  const formatAdvocates = (advocates: string) => {
    if (!advocates || advocates === 'Not Mentioned') return 'Not mentioned'
    return advocates
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300 p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Scale className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{caseData.case_type}</h3>
            <p className="text-xs text-gray-500">{caseData.cnr_number}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            {caseData.court_type}
          </span>
        </div>
      </div>

      {/* Case Details */}
      <div className="space-y-3">
        <div className="flex items-start space-x-2">
          <FileText className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-600">Reg: {caseData.registration_number}</p>
            <p className="text-xs text-gray-500">Filed: {caseData.registration_date}</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <User className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-600 break-words">{formatParties(caseData.parties)}</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Clock className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900">{caseData.purpose}</p>
            <p className="text-xs text-gray-500">Stage: {caseData.case_stage}</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-600">{caseData.judge}</p>
            <p className="text-xs text-gray-500">
              Advocates: {formatAdvocates(caseData.advocate_names)}
            </p>
          </div>
        </div>

        {caseData.act_name && caseData.section && (
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">{caseData.act_name}</span>
              <span className="text-xs font-medium text-blue-600">Sec. {caseData.section}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
