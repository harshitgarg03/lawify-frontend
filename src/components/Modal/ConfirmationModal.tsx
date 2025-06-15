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
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 transform transition-all"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border_color-primary/50">
          <h3 id="modal-title" className="text-base font-medium text-text_color-primary">
            {title}
          </h3>
          <IconButton
            icon={<FaXmark />}
            onClick={onClose}
            size={4}
            overrideStyle="hover:text-gray-600 transition-colors"
          />
        </div>

        {/* Content */}
        <div className="px-5 py-6">
          <p className="text-text_color-secondary text-base leading-relaxed">{message}</p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-5 py-3 border-t border-border_color-primary/50">
          <Button
            text={cancelText}
            onClick={onClose}
            bg="white"
            overrideStyle="hover:bg-gray-50 transition-colors text-sm"
          />
          <Button
            text={confirmText}
            onClick={onConfirm}
            bg="black"
            overrideStyle="hover:bg-gray-800 transition-colors text-sm"
          />
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal
