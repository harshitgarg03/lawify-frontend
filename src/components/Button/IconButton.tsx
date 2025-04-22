import React from 'react'
import { GenericFunction } from '@models/general'

interface Props {
  icon: React.ReactElement<{ className?: string }>
  onClick: GenericFunction<any>
  size?: number
  overrideStyle?: string
}

const IconButton: React.FC<Props> = ({ icon, onClick, size = 6, overrideStyle = '' }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`p-2 hover:cursor-pointer hover:bg-bg_color-hover rounded-md ${overrideStyle}`}
    >
      {React.cloneElement(icon, {
        className: `text-text_color-tertiary w-${size} h-${size}`
      })}
    </button>
  )
}

export default IconButton
