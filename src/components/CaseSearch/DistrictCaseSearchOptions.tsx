import React, { useState } from 'react'
import { State, District, CourtComplex, CourtEstablishment } from '@models/caseSearch'
import DistrictCaseSearchOptionsCNR from './DistrictCaseSearchOptionsCNR'
import DistrictCaseSearchOptionsCaseNumber from './DistrictCaseSearchOptionsCaseNumber'
import DistrictCaseSearchOptionsPartyName from './DistrictCaseSearchOptionsPartyName'
import DistrictCaseSearchOptionsAdvocate from './DistrictCaseSearchOptionsAdvocate'

interface DistrictCaseSearchOptionsProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

type TabType = 'cnr' | 'caseNumber' | 'partyName' | 'advocate'

const DistrictCaseSearchOptions: React.FC<DistrictCaseSearchOptionsProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('cnr')

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab)
  }

  // Create props object for child components
  const locationProps = {
    selectedState,
    selectedDistrict,
    selectedCourtComplex,
    selectedCourtEstablishment
  }

  return (
    <div className="mt-4">
      <h3 className="text-lg font-medium mb-4 text-text_color-primary">Search Options</h3>

      {/* Tabs */}
      <div className="border-b border-border_color-secondary mb-4">
        <div className="flex">
          <button
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'cnr'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-text_color-secondary hover:text-primary-600'
            }`}
            onClick={() => handleTabChange('cnr')}
          >
            CNR Number
          </button>

          <button
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'caseNumber'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-text_color-secondary hover:text-primary-600'
            }`}
            onClick={() => handleTabChange('caseNumber')}
          >
            Case Number
          </button>

          <button
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'partyName'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-text_color-secondary hover:text-primary-600'
            }`}
            onClick={() => handleTabChange('partyName')}
          >
            Party Name
          </button>

          <button
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'advocate'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-text_color-secondary hover:text-primary-600'
            }`}
            onClick={() => handleTabChange('advocate')}
          >
            Advocate
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'cnr' && <DistrictCaseSearchOptionsCNR {...locationProps} />}
        {activeTab === 'caseNumber' && <DistrictCaseSearchOptionsCaseNumber {...locationProps} />}
        {activeTab === 'partyName' && <DistrictCaseSearchOptionsPartyName {...locationProps} />}
        {activeTab === 'advocate' && <DistrictCaseSearchOptionsAdvocate {...locationProps} />}
      </div>
    </div>
  )
}

export default DistrictCaseSearchOptions
