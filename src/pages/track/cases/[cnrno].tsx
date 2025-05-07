import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue, useCaseBasicInfo } from '@api/caseSearch'
import Button from '@components/Button/Button'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: queueItems } = useUserCaseQueue(userId)
  const { data: caseInfo, isLoading: isLoadingCaseInfo } = useCaseBasicInfo(cnrno as string)

  // Find the specific case
  const caseDetails = queueItems?.find((item) => item.cnr_number === cnrno)

  const handleBack = () => {
    router.push('/track')
  }

  if (!caseDetails) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <Button text="Back" onClick={handleBack} bg="gray" />
          </div>
          <div className="text-center text-gray-500">Case not found</div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button text="Back" onClick={handleBack} bg="gray" />
        </div>

        <div className="space-y-6">
          {/* Case Status Card */}
          <div className="bg-white rounded-lg shadow-sm border border-border_color-primary p-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-semibold mb-2">Case Details</h1>
                <div className="text-text_color-secondary">
                  CNR Number: {caseDetails.cnr_number}
                </div>
              </div>
              <CaseQueueStatusBadge status={caseDetails.status} />
            </div>
          </div>

          {/* Case Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border border-border_color-primary p-6">
              <h2 className="text-lg font-medium mb-4">Basic Information</h2>
              <div className="space-y-4">
                {isLoadingCaseInfo ? (
                  <div className="animate-pulse space-y-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-4 bg-gray-200 rounded w-3/4"></div>
                    ))}
                  </div>
                ) : caseInfo ? (
                  <>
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
                  </>
                ) : (
                  <div className="text-gray-500">Failed to load case information</div>
                )}
              </div>
            </div>

            {/* Party Information */}
            <div className="bg-white rounded-lg shadow-sm border border-border_color-primary p-6">
              <h2 className="text-lg font-medium mb-4">Party Information</h2>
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
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Petitioner/Applicant
                      </h3>
                      <div className="space-y-2">
                        {caseInfo['Petitioner/Applicant Details'].map((petitioner, index) => (
                          <div key={index} className="bg-gray-50 p-3 rounded-md">
                            <div className="font-medium">{petitioner.Petitioner}</div>
                            {petitioner.Advocate && (
                              <div className="text-sm text-gray-600">
                                Advocate: {petitioner.Advocate}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Respondent/Defendant
                      </h3>
                      <div className="space-y-2">
                        {caseInfo['Respondent/Defendant Details'].map((respondent, index) => (
                          <div key={index} className="bg-gray-50 p-3 rounded-md">
                            <div className="font-medium">{respondent.Respondent}</div>
                            {respondent.Advocate && (
                              <div className="text-sm text-gray-600">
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

          {/* Queue Information */}
          <div className="bg-white rounded-lg shadow-sm border border-border_color-primary p-6">
            <h2 className="text-lg font-medium mb-4">Queue Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-gray-500">Added At</div>
                <div className="font-medium">{new Date(caseDetails.added_at).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Processed At</div>
                <div className="font-medium">
                  {caseDetails.processed_at
                    ? new Date(caseDetails.processed_at).toLocaleString()
                    : '-'}
                </div>
              </div>
              {caseDetails.error_message && (
                <div>
                  <div className="text-sm text-gray-500">Error Message</div>
                  <div className="font-medium text-red-600">{caseDetails.error_message}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CaseDetailsPage
