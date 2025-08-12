import { useState } from 'react'
import Button from '@components/Button/Button'
import { FiList } from 'react-icons/fi'
import AddActModal from '@components/Modal/AddActModal'

interface CaseActsTabProps {
  acts: Array<{
    act_name: string
    section: string
  }>
  cnrNumber?: string
  onActsRefresh?: () => void
}

export const CaseActsTab: React.FC<CaseActsTabProps> = ({ 
  acts, 
  cnrNumber = '',
  onActsRefresh 
}) => {
  const [showAddActModal, setShowAddActModal] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Acts & Sections</h3>
        <Button text="Add Act" onClick={() => setShowAddActModal(true)} bg="black" />
      </div>
      {acts && acts.length > 0 ? (
        <div className="space-y-3">
          {acts.map((act, index) => (
            <div key={index} className="bg-white border border-border_color-primary rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{act.act_name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{act.section}</p>
                </div>
                {/* <Button text="Edit" onClick={() => {}} bg="white" /> */}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiList className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No acts added</p>
          <p className="text-sm text-gray-500 mt-1">Acts and sections will appear here</p>
        </div>
      )}

      {/* Add Act Modal */}
      <AddActModal
        isOpen={showAddActModal}
        onClose={() => setShowAddActModal(false)}
        cnrNumber={cnrNumber}
        onActAdded={onActsRefresh}
      />
    </div>
  )
}
