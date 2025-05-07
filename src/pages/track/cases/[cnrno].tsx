import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue, useCaseBasicInfo, useCaseDetails } from '@api/caseSearch'
import Button from '@components/Button/Button'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { FaFileAlt, FaHistory, FaExchangeAlt, FaGavel } from 'react-icons/fa'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: queueItems } = useUserCaseQueue(userId)
  const { data: caseInfo, isLoading: isLoadingCaseInfo } = useCaseBasicInfo(cnrno as string)
  const { data: detailedCaseInfo, isLoading: isLoadingDetailedInfo } = useCaseDetails(
    cnrno as string
  )

  // Find the specific case from queue
  const queueItem = queueItems?.find((item) => item.cnr_number === cnrno)

  const handleBack = () => {
    router.push('/track')
  }

  if (!queueItem) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <Button text="Back" onClick={handleBack} bg="black" />
          </div>
          <div className="text-center text-gray-500">Case not found</div>
        </div>
      </Layout>
    )
  }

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
                  CNR Number: {queueItem.cnr_number}
                </div>
              </div>
              <CaseQueueStatusBadge status={queueItem.status} />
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
                  {isLoadingCaseInfo ? (
                    <div className="animate-pulse space-y-4">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-4 bg-gray-200 rounded w-3/4"></div>
                      ))}
                    </div>
                  ) : caseInfo ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <div className="text-sm text-gray-500">Case Type</div>
                        <div className="font-medium">{caseInfo['Case Type']}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Filing Number</div>
                        <div className="font-medium">{caseInfo['Filing Number']}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Filing Date</div>
                        <div className="font-medium">{caseInfo['Filing Date']}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Registration Number</div>
                        <div className="font-medium">{caseInfo['Registration Number']}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Registration Date</div>
                        <div className="font-medium">{caseInfo['Registration Date']}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Case Stage</div>
                        <div className="font-medium">{caseInfo['Case Stage']}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500">Failed to load case information</div>
                  )}
                </div>
              </div>

              {/* Party Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-6">
                  <FaGavel className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Party Information</h2>
                </div>
                <div className="space-y-6">
                  {isLoadingCaseInfo ? (
                    <div className="animate-pulse space-y-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-4 bg-gray-200 rounded w-3/4"></div>
                      ))}
                    </div>
                  ) : caseInfo ? (
                    <>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-3">
                          Petitioner/Applicant
                        </h3>
                        <div className="space-y-3">
                          {caseInfo['Petitioner/Applicant Details'].map((petitioner, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                            >
                              <div className="font-medium">{petitioner.Petitioner}</div>
                              {petitioner.Advocate && (
                                <div className="text-sm text-gray-600 mt-1">
                                  Advocate: {petitioner.Advocate}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-3">
                          Respondent/Defendant
                        </h3>
                        <div className="space-y-3">
                          {caseInfo['Respondent/Defendant Details'].map((respondent, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                            >
                              <div className="font-medium">{respondent.Respondent}</div>
                              {respondent.Advocate && (
                                <div className="text-sm text-gray-600 mt-1">
                                  Advocate: {respondent.Advocate}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500">Failed to load party information</div>
                  )}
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
                      {new Date(queueItem.added_at).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Processed At</div>
                    <div className="font-medium">
                      {queueItem.processed_at
                        ? new Date(queueItem.processed_at).toLocaleString()
                        : '-'}
                    </div>
                  </div>
                  {queueItem.error_message && (
                    <div>
                      <div className="text-sm text-gray-500">Error Message</div>
                      <div className="font-medium text-red-600">{queueItem.error_message}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Acts Information */}
              {!isLoadingDetailedInfo &&
                detailedCaseInfo?.Acts &&
                detailedCaseInfo.Acts.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FaFileAlt className="text-primary-600 text-xl" />
                      <h2 className="text-lg font-medium">Acts & Sections</h2>
                    </div>
                    <div className="space-y-3">
                      {detailedCaseInfo.Acts.map((act, index) => (
                        <div
                          key={index}
                          className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                        >
                          <div className="font-medium">{act['Under Act(s)']}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {act['Under Section(s)']}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>

          {/* Case History & Transfers */}
          {!isLoadingDetailedInfo && detailedCaseInfo && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Case History */}
              {detailedCaseInfo.History && detailedCaseInfo.History.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <FaHistory className="text-primary-600 text-xl" />
                    <h2 className="text-lg font-medium">Case History</h2>
                  </div>
                  <div className="space-y-4">
                    {detailedCaseInfo.History.map((history, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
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
                    ))}
                  </div>
                </div>
              )}

              {/* Case Transfers */}
              {detailedCaseInfo['Case Transfers'] &&
                detailedCaseInfo['Case Transfers'].length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <FaExchangeAlt className="text-primary-600 text-xl" />
                      <h2 className="text-lg font-medium">Case Transfers</h2>
                    </div>
                    <div className="space-y-4">
                      {detailedCaseInfo['Case Transfers'].map((transfer, index) => (
                        <div
                          key={index}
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
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* Orders Section */}
          {!isLoadingDetailedInfo &&
            detailedCaseInfo?.Orders &&
            detailedCaseInfo.Orders.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-6">
                  <FaGavel className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Orders</h2>
                </div>
                <div className="space-y-4">
                  {detailedCaseInfo.Orders.map((order, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">Order #{order['Order Number']}</div>
                          <div className="text-sm text-gray-600 mt-1">{order['Order Details']}</div>
                        </div>
                        <div className="text-sm text-gray-500">{order['Order Date']}</div>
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
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>
    </Layout>
  )
}

export default CaseDetailsPage
