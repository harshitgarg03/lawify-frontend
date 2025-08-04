import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { setActiveSectionSidebar } from '@redux/slices/configSlice'
import { FiArrowLeft, FiHome, FiBriefcase, FiSearch, FiCalendar, FiPlus } from 'react-icons/fi'

const TrackSectionSidebar = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const handleBack = () => {
    dispatch(setActiveSectionSidebar(null))
  }

  const trackItems = [
    { icon: FiHome, label: 'Dashboard', route: '/track' },
    { icon: FiBriefcase, label: 'My Cases', route: '/track/cases/my-cases' },
    { icon: FiSearch, label: 'Search Cases', route: '/track/cases/search' },
    { icon: FiCalendar, label: 'Schedule', route: '/track/cases/schedule' },
    { icon: FiPlus, label: 'Add New Case', route: '/track/cases/new' }
  ]

  return (
    <div className="w-64 bg-bg_color-sidebar border-r border-border_color-primary h-full">
      {/* Header */}
      <div className="p-4 border-b border-border_color-primary">
        <div className="flex items-center gap-3 mb-4">
          <button 
            onClick={handleBack} 
            className="p-1 hover:bg-bg_color-hover rounded"
            title="Back to main sidebar"
          >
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
              className="flex items-center gap-3 p-3 hover:bg-bg_color-hover rounded-md cursor-pointer transition-colors"
              onClick={() => router.push(item.route)}
            >
              <item.icon size={18} />
              <span className="text-sm">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TrackSectionSidebar