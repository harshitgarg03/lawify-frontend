import { ReactNode } from 'react'
import Layout from '@components/Layout/Layout'
import TrackSidebar from '@components/Track/TrackSidebar'

interface TrackLayoutProps {
  children: ReactNode
}

const TrackLayout = ({ children }: TrackLayoutProps) => {
  return (
    <Layout>
      <div className="flex h-full">
        <TrackSidebar />
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </Layout>
  )
}

export default TrackLayout
