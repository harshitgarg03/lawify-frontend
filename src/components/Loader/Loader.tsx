import React from 'react'

interface LoaderProps {
  text?: string
  size?: 'small' | 'medium' | 'large'
  className?: string
}

const Loader: React.FC<LoaderProps> = ({ text, size = 'medium', className = '' }) => {
  const sizeClasses = {
    small: 'w-5 h-5',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        <div
          className={`${sizeClasses[size]} border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin`}
        />
        <div className="absolute inset-0 border-2 border-transparent border-t-blue-600 rounded-full animate-pulse opacity-30" />
      </div>
      {text && <p className="mt-3 text-sm text-gray-600">{text}</p>}
    </div>
  )
}

export default Loader
