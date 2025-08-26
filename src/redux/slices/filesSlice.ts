import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface ProcessedFile {
  id: string
  name: string
  size: number
  type: string
  base64Data: string
  originalFile: File
  uploadedAt: Date
}

interface FilesState {
  uploadedFiles: ProcessedFile[]
  isProcessing: boolean
  error: string | null
}

const initialState: FilesState = {
  uploadedFiles: [],
  isProcessing: false,
  error: null
}

const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    
    addProcessedFiles: (state, action: PayloadAction<ProcessedFile[]>) => {
      state.uploadedFiles = [...state.uploadedFiles, ...action.payload]
      state.isProcessing = false
      state.error = null
    },
    
    removeFile: (state, action: PayloadAction<string>) => {
      state.uploadedFiles = state.uploadedFiles.filter(file => file.id !== action.payload)
    },
    
    clearAllFiles: (state) => {
      state.uploadedFiles = []
      state.error = null
    },
    
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload
      state.isProcessing = false
    }
  }
})

export const {
  setProcessing,
  addProcessedFiles,
  removeFile,
  clearAllFiles,
  setError
} = filesSlice.actions

// Selectors
export const selectUploadedFiles = (state: { files: FilesState }) => state.files.uploadedFiles
export const selectFilesCount = (state: { files: FilesState }) => state.files.uploadedFiles.length
export const selectIsProcessingFiles = (state: { files: FilesState }) => state.files.isProcessing
export const selectFilesError = (state: { files: FilesState }) => state.files.error

export default filesSlice.reducer