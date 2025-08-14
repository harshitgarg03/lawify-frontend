import { FiFileText, FiUsers, FiEdit3, FiList, FiDollarSign } from 'react-icons/fi'
import { CaseHistoryTab } from './tabs/CaseHistoryTab'
import { CaseOrdersTab } from './tabs/CaseOrdersTab'
import { CaseActsTab } from './tabs/CaseActsTab'
import { CasePartiesTab } from './tabs/CasePartiesTab'
import { CaseInvoiceTab } from './tabs/CaseInvoiceTab'

export type TabType = 'listings' | 'orders' | 'acts' | 'contacts' | 'invoices'

interface CaseTabsProps {
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
  caseData: any
  onOrderClick?: (url: string, orderNum: string, date: string) => void
  onOrdersRefresh?: () => void
  onHistoryRefresh?: () => void
  onActsRefresh?: () => void
  onPartiesRefresh?: () => void
  partiesEditingProps?: {
    isEditing: (field: string) => boolean
    updateField: (field: string, value: string) => void
    cancelEdit: (field: string) => void
    startEditing: (field: string) => void
  }

}

const tabConfig = [
  { id: 'listings' as TabType, label: 'History', icon: FiFileText },
  { id: 'orders' as TabType, label: 'Orders', icon: FiList },
  { id: 'acts' as TabType, label: 'Acts & Sections', icon: FiEdit3 },
  { id: 'contacts' as TabType, label: 'Parties', icon: FiUsers },
  { id: 'invoices' as TabType, label: 'Invoices', icon: FiDollarSign }
]

export const CaseTabs: React.FC<CaseTabsProps> = ({
  activeTab,
  setActiveTab,
  caseData,
  onOrderClick,
  onOrdersRefresh,
  onHistoryRefresh,
  onActsRefresh,
  onPartiesRefresh,
  partiesEditingProps
}) => {
  const renderTabContent = () => {
    switch (activeTab) {
      case 'listings':
        return (
          <CaseHistoryTab
            history={caseData.case.history}
            cnrNumber={caseData.case.cnr_number}
            onHistoryRefresh={onHistoryRefresh}
          />
        )
      case 'orders':
        return (
          <CaseOrdersTab
            orders={caseData.case.orders}
            onOrderClick={onOrderClick}
            cnrNumber={caseData.case.cnr_number}
            onOrdersRefresh={onOrdersRefresh}
          />
        )
      case 'acts':
        return (
          <CaseActsTab
            acts={caseData.case.acts}
            cnrNumber={caseData.case.cnr_number}
            onActsRefresh={onActsRefresh}
          />
        )
      case 'contacts':
        return (
          <CasePartiesTab
            petitioners={caseData.case.petitioners}
            respondents={caseData.case.respondents}
            cnrNumber={caseData.case.cnr_number}
            onPartiesRefresh={onPartiesRefresh}
            {...partiesEditingProps}

          />
        )
      case 'invoices':
        return (
          <CaseInvoiceTab
            invoiceData={caseData.case.invoice_data}
            onRaiseInvoice={() =>
              console.log('Raise invoice clicked for case:', caseData.case.cnr_number)
            }
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-border_color-primary">
      {/* Tab Headers */}
      <div className="border-b border-border_color-primary">
        <div className="flex">
          {tabConfig.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                className={`flex items-center gap-2 py-4 px-6 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary-600 border-primary-600'
                    : 'text-text_color-secondary border-transparent hover:text-primary-600'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">{renderTabContent()}</div>
    </div>
  )
}
