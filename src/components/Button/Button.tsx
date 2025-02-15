type Props = {
  text: string
  onClick?: () => void
  bg: 'white' | 'black'
  overrideStyle?: string
  disabled?: boolean
}

const Button = ({ text, onClick, bg, overrideStyle, disabled = false }: Props) => {
  const bgClass = disabled
    ? 'bg-gray-400'
    : bg === 'white'
    ? 'bg-bg_color-button-secondary'
    : 'bg-bg_color-button-primary'
  const textClass = bg === 'white' ? 'text-text_color-primary' : 'text-text_color-inverted'
  const hoverClass = disabled
    ? ''
    : bg === 'white'
    ? 'hover:bg-bg_color-button-secondary-hover'
    : 'hover:bg-bg_color-button-primary-hover'
  const borderClass = disabled
    ? 'border-gray-400'
    : bg === 'white'
    ? 'border-border_color-secondary'
    : 'border-border_color-inverted'
  const cursorClass = disabled ? 'cursor-not-allowed' : 'hover:cursor-pointer'

  return (
    <div
      className={`${bgClass} ${textClass} ${hoverClass} border-2 ${borderClass} rounded-full p-2 px-4 ${cursorClass} ${overrideStyle}`}
      onClick={!disabled ? onClick : undefined}
    >
      {text}
    </div>
  )
}

export default Button
