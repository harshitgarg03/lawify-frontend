import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue } from '@api/caseSearch'
import Button from '@components/Button/Button'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: queueItems } = useUserCaseQueue(userId)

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

        <div className="bg-white rounded-lg shadow-sm border border-border_color-primary p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Case Details</h1>
              <div className="text-text_color-secondary">CNR Number: {caseDetails.cnr_number}</div>
            </div>
            <CaseQueueStatusBadge status={caseDetails.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-medium mb-4">Case Information</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Advocate</div>
                  <div className="font-medium">Naresh Garg</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Added At</div>
                  <div className="font-medium">
                    {new Date(caseDetails.added_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Processed At</div>
                  <div className="font-medium">
                    {caseDetails.processed_at
                      ? new Date(caseDetails.processed_at).toLocaleString()
                      : '-'}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-medium mb-4">Status Information</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Current Status</div>
                  <div className="font-medium capitalize">{caseDetails.status}</div>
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
      </div>
    </Layout>
  )
}

export default CaseDetailsPage
