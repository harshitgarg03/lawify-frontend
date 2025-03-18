type Props = {
  text: string
  onClick?: () => void
  bg: 'white' | 'black'
  overrideStyle?: string
  disabled?: boolean
}

const Button = ({ text, onClick, bg, overrideStyle, disabled = false }: Props) => {
  // Background class
  let bgClass = 'bg-bg_color-button-primary'
  if (disabled) {
    bgClass = 'bg-gray-400'
  } else if (bg === 'white') {
    bgClass = 'bg-bg_color-button-secondary'
  }

  // Text color class
  let textClass = 'text-text_color-inverted'
  if (bg === 'white') {
    textClass = 'text-text_color-primary'
  }

  // Hover class
  let hoverClass = 'hover:bg-bg_color-button-primary-hover'
  if (disabled) {
    hoverClass = ''
  } else if (bg === 'white') {
    hoverClass = 'hover:bg-bg_color-button-secondary-hover'
  }

  // Border class
  let borderClass = 'border-border_color-inverted'
  if (disabled) {
    borderClass = 'border-gray-400'
  } else if (bg === 'white') {
    borderClass = 'border-border_color-secondary'
  }

  // Cursor class
  let cursorClass = 'hover:cursor-pointer'
  if (disabled) {
    cursorClass = 'cursor-not-allowed'
  }

  // Click handler
  const handleClick = disabled ? undefined : onClick

  return (
    <div
      className={`${bgClass} ${textClass} ${hoverClass} border-2 ${borderClass} rounded-full p-2 px-4 ${cursorClass} ${overrideStyle} text-center`}
      onClick={handleClick}
    >
      {text}
    </div>
  )
}

export default Button
