import React from 'react'
import { GoDatabase } from 'react-icons/go'

interface EmptyLoaderProps {
  size?: number
  text?: string
}

const EmptyLoader: React.FC<EmptyLoaderProps> = ({ size = 50, text = '' }) => {
  return (
    <div className="flex flex-col items-center justify-center">
      <GoDatabase className={`text-text_color-tertiary`} size={size} />
      {text && <p className="text-text_color-tertiary mt-2">{text}</p>}
    </div>
  )
}

export default EmptyLoader
