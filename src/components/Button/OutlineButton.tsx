import { CSSProperties } from 'react'

interface OutlineButtonProps {
  text: string
  onClick: () => void
  overrideStyle?: CSSProperties
}

const OutlineButton = ({ text, onClick, overrideStyle }: OutlineButtonProps) => {
  return (
    <button
      onClick={onClick}
      style={overrideStyle}
      className="px-16 py-2 border border-black text-black rounded-full hover:bg-bg_color-hover transition-colors duration-200"
    >
      {text}
    </button>
  )
}

export default OutlineButton
