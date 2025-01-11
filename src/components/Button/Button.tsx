type Props = {
  text: string
  onClick?: () => void
  bg: 'white' | 'black'
  overrideStyle?: string
}

const Button = ({ text, onClick, bg, overrideStyle }: Props) => {
  const bgClass = bg === 'white' ? 'bg-bg_color-button-secondary' : 'bg-bg_color-button-primary'
  const textClass = bg === 'white' ? 'text-text_color-primary' : 'text-text_color-inverted'
  const hoverClass =
    bg === 'white'
      ? 'hover:bg-bg_color-button-secondary-hover'
      : 'hover:bg-bg_color-button-primary-hover'
  const borderClass =
    bg === 'white' ? 'border-border_color-secondary' : 'border-border_color-inverted'

  return (
    <div
      className={`${bgClass} ${textClass} ${hoverClass} border-2 ${borderClass} rounded-full p-2 px-4 hover:cursor-pointer ${overrideStyle} `}
      onClick={onClick}
    >
      {text}
    </div>
  )
}

export default Button
