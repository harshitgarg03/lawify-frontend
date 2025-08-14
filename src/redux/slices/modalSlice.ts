import { createSlice } from '@reduxjs/toolkit'

interface ContentModalData {
  title: string
  content: string
}

interface ModalState {
  showUsageLimitModal: boolean
  contentModal: {
    isOpen: boolean
    data: ContentModalData
  }
}

const initialState: ModalState = {
  showUsageLimitModal: false,
  contentModal: {
    isOpen: false,
    data: {
      title: '',
      content: ''
    }
  }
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
    },
    showContentModal: (state, action: { payload: ContentModalData }) => {
      state.contentModal.isOpen = true
      state.contentModal.data = action.payload
    },
    hideContentModal: (state) => {
      state.contentModal.isOpen = false
      state.contentModal.data = { title: '', content: '' }
    }
  }
})

export const { showUsageLimitModal, hideUsageLimitModal, showContentModal, hideContentModal } =
  modalSlice.actions

// Selectors
export const selectShowUsageLimitModal = (state: { modal: ModalState }) =>
  state.modal.showUsageLimitModal

export const selectContentModal = (state: { modal: ModalState }) => state.modal.contentModal

export default modalSlice.reducer
