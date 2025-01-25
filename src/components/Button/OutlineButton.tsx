interface OutlineButtonProps {
  text: string
  onClick: () => void
  overrideStyle?: string
}

const OutlineButton = ({ text, onClick, overrideStyle }: OutlineButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`px-16 py-2 border border-black text-black rounded-full hover:bg-bg_color-hover transition-colors duration-200 ${overrideStyle}`}
    >
      {text}
    </button>
  )
}

export default OutlineButton
