// import Button from '@components/Button/Button'
import { FiUsers } from 'react-icons/fi'

interface Party {
  party_name: string
  advocate_name?: string
}

interface CasePartiesTabProps {
  petitioners: Party[]
  respondents: Party[]
}

export const CasePartiesTab: React.FC<CasePartiesTabProps> = ({ petitioners, respondents }) => {
  const allParties = [
    ...(petitioners || []).map((p) => ({ ...p, type: 'Petitioner' })),
    ...(respondents || []).map((r) => ({ ...r, type: 'Respondent' }))
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Parties</h3>
        {/* <Button text="Add Party" onClick={() => {}} bg="black" /> */}
      </div>
      {allParties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allParties.map((party, index) => (
            <div key={index} className="bg-white border border-border_color-primary rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-gray-900">{party.party_name}</h4>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        party.type === 'Petitioner'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {party.type}
                    </span>
                  </div>
                  {party.advocate_name && (
                    <p className="text-sm text-gray-600 mt-1">Advocate: {party.advocate_name}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiUsers className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No parties added</p>
          <p className="text-sm text-gray-500 mt-1">Petitioners and respondents will appear here</p>
        </div>
      )}
    </div>
  )
}
