import { NextPage } from 'next'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue } from '@api/caseSearch'
import { useUsageStats, checkFeatureAccess } from '@api/usage'
import { useUsageLimitModal } from '@hooks/useUsageLimitModal'
import TrackedCasesTable from '@components/Track/TrackedCasesTable'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import { useRouter } from 'next/router'

const Track: NextPage = () => {
  const router = useRouter()
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { data: queueItems } = useUserCaseQueue(clerkUserId)
  const { usage } = useUsageStats(clerkUserId)
  const { showUsageLimitModal } = useUsageLimitModal()

  // Calculate statistics
  const totalCases = queueItems?.length ?? 0
  const completedCases = queueItems?.filter((item) => item.status === 'completed').length ?? 0
  const pendingCases =
    queueItems?.filter((item) => item.status === 'pending' || item.status === 'processing')
      .length ?? 0

  const handleAddNewCase = () => {
    // Check if user has access to add new cases
    if (usage && !checkFeatureAccess(usage)) {
      showUsageLimitModal()
      return
    }

    router.push('/track/cases/search')
  }

  return (
    <Layout>
      <div className="p-8 h-full relative">
        <div className="px-8">
          <h2 className="text-2xl font-semibold mb-1">Your Cases</h2>
          <div className="text-text_color-secondary mb-8">
            Track and monitor the status of your legal cases.
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="border rounded-lg p-6 bg-white shadow-sm">
              <div className="text-4xl font-bold mb-2 text-center text-gray-800">{totalCases}</div>
              <div className="text-gray-600 text-center font-medium">Total Cases</div>
            </div>

            <div className="border rounded-lg p-6 bg-white shadow-sm">
              <div className="text-4xl font-bold mb-2 text-center text-green-600">
                {completedCases}
              </div>
              <div className="text-gray-600 text-center font-medium">Successfully Imported</div>
            </div>

            <div className="border rounded-lg p-6 bg-white shadow-sm">
              <div className="text-4xl font-bold mb-2 text-center text-yellow-600">
                {pendingCases}
              </div>
              <div className="text-gray-600 text-center font-medium">Pending Import</div>
            </div>
          </div>

          {/* Tracked Cases Table */}
          <div className="rounded-lg shadow overflow-hidden border border-border_color-primary">
            <TrackedCasesTable />
          </div>
        </div>

        {/* Fixed bottom right button */}
        <div className="fixed bottom-8 right-8">
          <Button text="Add New Case" onClick={handleAddNewCase} bg="black" />
        </div>
      </div>
    </Layout>
  )
}

export default Track
