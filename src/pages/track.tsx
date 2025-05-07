import { NextPage } from 'next'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue } from '@api/caseSearch'
import TrackedCasesTable from '@components/Track/TrackedCasesTable'

const Track: NextPage = () => {
  const { id: userId } = useSelector((state: RootState) => state.user)
  const { data: queueItems } = useUserCaseQueue(userId)

  // Calculate statistics
  const totalCases = queueItems?.length ?? 0
  const completedCases = queueItems?.filter((item) => item.status === 'completed').length ?? 0
  const pendingCases =
    queueItems?.filter((item) => item.status === 'pending' || item.status === 'processing')
      .length ?? 0

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Your Cases</h1>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <div className="text-4xl font-bold mb-2 text-center text-gray-800">{totalCases}</div>
          <div className="text-gray-600 text-center font-medium">Total Cases</div>
        </div>

        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <div className="text-4xl font-bold mb-2 text-center text-green-600">{completedCases}</div>
          <div className="text-gray-600 text-center font-medium">Successfully Imported</div>
        </div>

        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <div className="text-4xl font-bold mb-2 text-center text-yellow-600">{pendingCases}</div>
          <div className="text-gray-600 text-center font-medium">Pending Import</div>
        </div>
      </div>

      {/* Tracked Cases Table */}
      <TrackedCasesTable />
    </div>
  )
}

export default Track
