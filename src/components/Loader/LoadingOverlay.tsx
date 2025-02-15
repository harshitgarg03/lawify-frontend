import React from 'react'
import Loader from './Loader'

interface LoadingOverlayProps {
  text?: string
  isTransparent?: boolean
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ text, isTransparent = false }) => {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isTransparent ? 'bg-white/70' : 'bg-white'
      }`}
    >
      <div className="text-center">
        <Loader size="large" text={text} />
      </div>
    </div>
  )
}

export default LoadingOverlay
