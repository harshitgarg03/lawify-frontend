import { ProcessedFile } from '@redux/slices/filesSlice'

// File size limits (in bytes)
export const FILE_SIZE_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_TOTAL_SIZE: 50 * 1024 * 1024, // 50MB for all files combined
} as const

// Supported file types for legal documents
export const SUPPORTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/jpg'
] as const

export interface FileValidationError {
  fileName: string
  error: string
}

/**
 * Validates a file against size and type constraints
 */
export const validateFile = (file: File): FileValidationError | null => {
  // Check file size
  if (file.size > FILE_SIZE_LIMITS.MAX_FILE_SIZE) {
    return {
      fileName: file.name,
      error: `File size exceeds ${FILE_SIZE_LIMITS.MAX_FILE_SIZE / (1024 * 1024)}MB limit`
    }
  }

  // Check file type
  if (!SUPPORTED_FILE_TYPES.includes(file.type as any)) {
    return {
      fileName: file.name,
      error: 'File type not supported. Please upload PDF, Word, Excel, PowerPoint, text files, or images.'
    }
  }

  return null
}

/**
 * Validates multiple files and total size
 */
export const validateFiles = (files: File[], existingFiles: ProcessedFile[] = []): FileValidationError[] => {
  const errors: FileValidationError[] = []
  
  // Validate individual files
  files.forEach(file => {
    const error = validateFile(file)
    if (error) {
      errors.push(error)
    }
  })

  // Calculate total size including existing files
  const existingTotalSize = existingFiles.reduce((total, file) => total + file.size, 0)
  const newTotalSize = files.reduce((total, file) => total + file.size, 0)
  const combinedTotalSize = existingTotalSize + newTotalSize

  if (combinedTotalSize > FILE_SIZE_LIMITS.MAX_TOTAL_SIZE) {
    errors.push({
      fileName: 'Total files',
      error: `Total file size exceeds ${FILE_SIZE_LIMITS.MAX_TOTAL_SIZE / (1024 * 1024)}MB limit`
    })
  }

  return errors
}

/**
 * Converts a File to Base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = () => {
      const result = reader.result as string
      // Remove data URL prefix (e.g., "data:application/pdf;base64,")
      const base64 = result.split(',')[1]
      resolve(base64)
    }
    
    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${file.name}`))
    }
    
    reader.readAsDataURL(file)
  })
}

/**
 * Processes multiple files into ProcessedFile format
 */
export const processFiles = async (files: FileList | File[]): Promise<ProcessedFile[]> => {
  const fileArray = Array.from(files)
  const processedFiles: ProcessedFile[] = []

  for (const file of fileArray) {
    try {
      const base64Data = await fileToBase64(file)
      
      const processedFile: ProcessedFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        base64Data,
        originalFile: file,
        uploadedAt: new Date()
      }
      
      processedFiles.push(processedFile)
    } catch (error) {
      console.error(`Failed to process file ${file.name}:`, error)
      throw new Error(`Failed to process file: ${file.name}`)
    }
  }

  return processedFiles
}

/**
 * Formats file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Gets display icon class for file type
 */
export const getFileTypeIcon = (type: string): string => {
  if (type.includes('image')) return 'FaFileImage'
  if (type.includes('pdf')) return 'FaFilePdf'  
  if (type.includes('word') || type.includes('document')) return 'FaFileWord'
  if (type.includes('excel') || type.includes('spreadsheet')) return 'FaFileExcel'
  if (type.includes('powerpoint') || type.includes('presentation')) return 'FaFilePowerpoint'
  return 'FaFile'
}