import { createSlice } from '@reduxjs/toolkit'

interface ModalState {
  showUsageLimitModal: boolean
}

const initialState: ModalState = {
  showUsageLimitModal: false
}

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    showUsageLimitModal: (state) => {
      state.showUsageLimitModal = true
    },
    hideUsageLimitModal: (state) => {
      state.showUsageLimitModal = false
    }
  }
})

export const { showUsageLimitModal, hideUsageLimitModal } = modalSlice.actions

// Selectors
export const selectShowUsageLimitModal = (state: { modal: ModalState }) =>
  state.modal.showUsageLimitModal

export default modalSlice.reducer
