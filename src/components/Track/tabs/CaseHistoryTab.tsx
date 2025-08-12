import { useState } from 'react'
import Button from '@components/Button/Button'
import { FiFileText } from 'react-icons/fi'
import AddHearingModal from '@components/Modal/AddHearingModal'

interface CaseHistoryTabProps {
  history: Array<{
    judge: string
    purpose: string
    hearing_date: string
    business_date: string
  }>
  cnrNumber?: string
  onHistoryRefresh?: () => void
}

export const CaseHistoryTab: React.FC<CaseHistoryTabProps> = ({ 
  history, 
  cnrNumber = '',
  onHistoryRefresh 
}) => {
  const [showAddHearingModal, setShowAddHearingModal] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Case History</h3>
        <div className="flex gap-2">
          <Button
            text="Add Hearing"
            onClick={() => setShowAddHearingModal(true)}
            bg="black"
          />
        </div>
      </div>
      {history && history.length > 0 ? (
        <div className="space-y-3">
          {history.map((hearing, index) => (
            <div key={index} className="bg-white border border-border_color-primary rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-gray-900">{hearing.purpose}</h4>
                    <span className="text-sm text-gray-500">{hearing.hearing_date}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Judge: {hearing.judge}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Business Date: {hearing.business_date}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiFileText className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No hearings available</p>
          <p className="text-sm text-gray-500 mt-1">
            Case hearing history will appear here when available
          </p>
        </div>
      )}

      {/* Add Hearing Modal */}
      <AddHearingModal
        isOpen={showAddHearingModal}
        onClose={() => setShowAddHearingModal(false)}
        cnrNumber={cnrNumber}
        onHearingAdded={onHistoryRefresh}
      />
    </div>
  )
}
