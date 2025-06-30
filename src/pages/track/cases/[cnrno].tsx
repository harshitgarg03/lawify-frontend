import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useCaseDetails } from '@api/caseSearch'
import Button from '@components/Button/Button'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { FaFileAlt, FaHistory, FaExchangeAlt, FaGavel } from 'react-icons/fa'
import { Party, ActAndSection, CaseHistory, CaseTransfer, Order } from '@models/caseSearch'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const { data: caseDetailsResponse, isLoading: isLoadingCaseInfo } = useCaseDetails(
    cnrno as string
  )

  const handleBack = () => {
    router.push('/track')
  }

  if (isLoadingCaseInfo) {
    return (
      <Layout>
        <div className="p-8 text-center">Loading case details...</div>
      </Layout>
    )
  }

  if (!caseDetailsResponse || !caseDetailsResponse.success) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <Button text="Back" onClick={handleBack} bg="black" />
          </div>
          <div className="text-center text-gray-500">
            Failed to load case details.
            {caseDetailsResponse?.message && ` Error: ${caseDetailsResponse.message}`}
          </div>
        </div>
      </Layout>
    )
  }

  const { data: caseInfo } = caseDetailsResponse

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button text="Back" onClick={handleBack} bg="black" />
        </div>

        <div className="space-y-8">
          {/* Case Status Card */}
          <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-semibold mb-2">Case Details</h1>
                <div className="text-text_color-secondary font-medium">
                  CNR Number: {caseInfo.cnr_number}
                </div>
              </div>
              <CaseQueueStatusBadge status={caseInfo.queue_information.status} />
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Basic Info & Parties */}
            <div className="lg:col-span-2 space-y-8">
              {/* Basic Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-6">
                  <FaFileAlt className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Basic Information</h2>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-sm text-gray-500">Case Type</div>
                      <div className="font-medium">{caseInfo.basic_information.case_type}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Filing Number</div>
                      <div className="font-medium">{caseInfo.basic_information.filing_number}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Filing Date</div>
                      <div className="font-medium">{caseInfo.basic_information.filing_date}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Registration Number</div>
                      <div className="font-medium">
                        {caseInfo.basic_information.registration_number}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Registration Date</div>
                      <div className="font-medium">
                        {caseInfo.basic_information.registration_date}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Case Stage</div>
                      <div className="font-medium">{caseInfo.basic_information.case_stage}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Party Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-6">
                  <FaGavel className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Party Information</h2>
                </div>
                <div className="space-y-6">
                  <>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">
                        Petitioner/Applicant
                      </h3>
                      <div className="space-y-3">
                        {caseInfo.party_information.petitioners &&
                        caseInfo.party_information.petitioners.length > 0 ? (
                          caseInfo.party_information.petitioners.map(
                            (petitioner: Party, index: number) => (
                              <div
                                key={`petitioner-${petitioner.party_name}-${index}`}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                              >
                                <div className="font-medium">{petitioner.party_name}</div>
                                {petitioner.advocate_name && (
                                  <div className="text-sm text-gray-600 mt-1">
                                    Advocate: {petitioner.advocate_name}
                                  </div>
                                )}
                              </div>
                            )
                          )
                        ) : (
                          <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg border border-gray-100">
                            No Petitioner/Applicant details available.
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">
                        Respondent/Defendant
                      </h3>
                      <div className="space-y-3">
                        {caseInfo.party_information.respondents &&
                        caseInfo.party_information.respondents.length > 0 ? (
                          caseInfo.party_information.respondents.map(
                            (respondent: Party, index: number) => (
                              <div
                                key={`respondent-${respondent.party_name}-${index}`}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                              >
                                <div className="font-medium">{respondent.party_name}</div>
                                {respondent.advocate_name && (
                                  <div className="text-sm text-gray-600 mt-1">
                                    Advocate: {respondent.advocate_name}
                                  </div>
                                )}
                              </div>
                            )
                          )
                        ) : (
                          <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg border border-gray-100">
                            No Respondent/Defendant details available.
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                </div>
              </div>
            </div>

            {/* Right Column - Additional Info */}
            <div className="space-y-8">
              {/* Queue Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <h2 className="text-lg font-medium mb-4">Queue Information</h2>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-500">Added At</div>
                    <div className="font-medium">
                      {new Date(caseInfo.queue_information.added_at).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Processed At</div>
                    <div className="font-medium">
                      {caseInfo.queue_information.processed_at
                        ? new Date(caseInfo.queue_information.processed_at).toLocaleString()
                        : '-'}
                    </div>
                  </div>
                  {caseInfo.queue_information.error_message && (
                    <div>
                      <div className="text-sm text-gray-500">Error Message</div>
                      <div className="font-medium text-red-600">
                        {caseInfo.queue_information.error_message}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Acts Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FaFileAlt className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Acts & Sections</h2>
                </div>
                <div className="space-y-3">
                  {caseInfo.acts_and_sections && caseInfo.acts_and_sections.length > 0 ? (
                    caseInfo.acts_and_sections.map((act: ActAndSection, index: number) => (
                      <div
                        key={`act-${act.act_name}-${index}`}
                        className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                      >
                        <div className="font-medium">{act.act_name}</div>
                        <div className="text-sm text-gray-600 mt-1">{act.section}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500">
                      No Acts & Sections information available.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Case History & Transfers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Case History */}
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaHistory className="text-primary-600 text-xl" />
                <h2 className="text-lg font-medium">Case History</h2>
              </div>
              <div className="space-y-4">
                {caseInfo.history && caseInfo.history.length > 0 ? (
                  caseInfo.history.map((history: CaseHistory, index: number) => (
                    <div
                      key={`history-${history['Hearing Date']}-${index}`}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{history.Judge}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {history['Purpose of Hearing']}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">{history['Hearing Date']}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No case history available.</div>
                )}
              </div>
            </div>

            {/* Case Transfers */}
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaExchangeAlt className="text-primary-600 text-xl" />
                <h2 className="text-lg font-medium">Case Transfers</h2>
              </div>
              <div className="space-y-4">
                {caseInfo.case_transfers && caseInfo.case_transfers.length > 0 ? (
                  caseInfo.case_transfers.map((transfer: CaseTransfer, index: number) => (
                    <div
                      key={`transfer-${transfer['Registration Number']}-${index}`}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">
                            Transfer #{transfer['Registration Number']}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            From: {transfer['From Court Number and Judge']}
                          </div>
                          <div className="text-sm text-gray-600">
                            To: {transfer['To Court Number and Judge']}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">{transfer['Transfer Date']}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">
                    No case transfer information available.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Orders Section */}
          <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
            <div className="flex items-center gap-2 mb-6">
              <FaGavel className="text-primary-600 text-xl" />
              <h2 className="text-lg font-medium">Orders</h2>
            </div>
            <div className="space-y-4">
              {caseInfo.orders && caseInfo.orders.length > 0 ? (
                caseInfo.orders.map((order: Order, index: number) => (
                  <div
                    key={`order-${order.order_number}-${index}`}
                    className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">Order #{order.order_number}</div>
                        <div className="text-sm text-gray-600 mt-1">{order.order_details}</div>
                      </div>
                      <div className="text-sm text-gray-500">{order.order_date}</div>
                    </div>
                    {order.BlobUri && (
                      <a
                        href={order.BlobUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-3 text-sm text-primary-600 hover:text-primary-700"
                      >
                        View Order Document
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500">No order information available.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CaseDetailsPage
