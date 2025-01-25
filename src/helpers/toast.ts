interface ToastOptions {
  title: string
  description: string
  type: 'success' | 'error' | 'info'
  autoClose?: boolean
}

export const createSuccessToast = (
  addToast: (toast: ToastOptions) => void,
  description: string,
  options?: Partial<Omit<ToastOptions, 'type'>>
) => {
  addToast({
    title: options?.title ?? 'Success',
    description,
    type: 'success',
    autoClose: options?.autoClose ?? true
  })
}

export const createErrorToast = (
  addToast: (toast: ToastOptions) => void,
  description: string,
  options?: Partial<Omit<ToastOptions, 'type'>>
) => {
  addToast({
    title: options?.title ?? 'Error',
    description,
    type: 'error',
    autoClose: options?.autoClose ?? true
  })
}

export const createInfoToast = (
  addToast: (toast: ToastOptions) => void,
  description: string,
  options?: Partial<Omit<ToastOptions, 'type'>>
) => {
  addToast({
    title: options?.title ?? 'Info',
    description,
    type: 'info',
    autoClose: options?.autoClose ?? true
  })
}

// Predefined toast messages
export const toastMessages = {
  microphonePermissionDenied: {
    title: 'Microphone Access Required',
    description: 'Please enable microphone access in your browser settings to start recording.',
    type: 'error',
    autoClose: false
  }
}
