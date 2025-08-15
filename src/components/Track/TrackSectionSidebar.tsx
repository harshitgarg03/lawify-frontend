import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { toggleSectionSidebarCollapse } from '@redux/slices/configSlice'
import { FiSidebar, FiCalendar, FiHome, FiBriefcase, FiSearch, FiPlus } from 'react-icons/fi'

const TrackSectionSidebar = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const handleCollapse = () => {
    dispatch(toggleSectionSidebarCollapse())
  }

  const trackItems = [
    { icon: FiHome, label: 'Dashboard', route: '/track' },
    { icon: FiBriefcase, label: 'My Cases', route: '/track' },
    { icon: FiSearch, label: 'Search Cases', route: '/track' },
    { icon: FiCalendar, label: 'Calendar', route: '/calendar' },
    { icon: FiPlus, label: 'Add New Case', route: '/track' }
  ]

  return (
    <div className="w-64 bg-bg_color-sidebar border-l border-r border-border_color-primary h-full">
      {/* Header */}
      <div className="p-4 border-b border-border_color-primary">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Track</h2>
          <button
            onClick={handleCollapse}
            className="p-1 hover:bg-bg_color-hover rounded"
            title="Collapse section sidebar"
          >
            <FiSidebar size={18} />
          </button>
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
