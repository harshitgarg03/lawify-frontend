import React from 'react'
import { GenericFunction } from '@models/general'

interface Props {
  icon: React.ReactNode
  onClick: GenericFunction<any>
  size?: number
  overrideStyle?: string
}

const IconButton = ({ icon, onClick, size = 6, overrideStyle }: Props) => {
  return (
    <div
      className={`p-2 hover:cursor-pointer hover:bg-bg_color-hover rounded-md ${overrideStyle}`}
      onClick={onClick}
    >
      {React.cloneElement(icon as React.ReactElement, {
        className: `text-text_color-tertiary w-${size} h-${size}`
      })}
    </div>
  )
}

export default IconButton
