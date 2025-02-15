import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface ScanState {
  selectedDocumentIds: string[]
}

const initialState: ScanState = {
  selectedDocumentIds: []
}

const scanSlice = createSlice({
  name: 'scan',
  initialState,
  reducers: {
    setSelectedDocuments: (state, action: PayloadAction<string[]>) => {
      state.selectedDocumentIds = action.payload
    },
    clearSelectedDocuments: (state) => {
      state.selectedDocumentIds = []
    }
  }
})

export const { setSelectedDocuments, clearSelectedDocuments } = scanSlice.actions
export default scanSlice.reducer
