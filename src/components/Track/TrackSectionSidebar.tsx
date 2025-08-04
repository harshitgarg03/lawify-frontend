import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { setActiveSectionSidebar } from '@redux/slices/configSlice'
import { FiArrowLeft, FiHome, FiBriefcase, FiSearch, FiCalendar } from 'react-icons/fi'

const TrackSectionSidebar = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const handleBack = () => {
    dispatch(setActiveSectionSidebar(null))
  }

  const trackItems = [
    { icon: FiHome, label: 'A', route: '/track' },
    { icon: FiBriefcase, label: 'B', route: '/track' },
    { icon: FiSearch, label: 'C', route: '/track' },
    { icon: FiCalendar, label: 'D', route: '/track' }
  ]

  return (
    <div className="w-64 bg-white border-r h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={handleBack} className="p-1 hover:bg-gray-100 rounded">
            <FiArrowLeft size={18} />
          </button>
          <h2 className="text-lg font-semibold">Track</h2>
        </div>
      </div>

      {/* Track Navigation */}
      <div className="p-4">
        <div className="space-y-1">
          {trackItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-md cursor-pointer"
              onClick={() => router.push(item.route)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TrackSectionSidebar