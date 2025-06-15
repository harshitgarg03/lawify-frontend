import { FaXmark } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'

interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
}

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel'
}: ConfirmationModalProps) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border_color-primary">
          <h3 className="text-lg font-semibold text-text_color-primary">{title}</h3>
          <IconButton
            icon={<FaXmark />}
            onClick={onClose}
            size={5}
            overrideStyle="hover:text-gray-600"
          />
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-text_color-secondary">{message}</p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-border_color-primary">
          <Button text={cancelText} onClick={onClose} bg="white" />
          <Button text={confirmText} onClick={onConfirm} bg="black" />
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal 