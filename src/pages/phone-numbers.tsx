import Layout from '@components/Layout/Layout'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import {
  useUserMobileNumbers,
  useCreateMobileNumber,
  useSetDefaultMobileNumber
} from '@api/mobileNumbers'
import { DataTable, Column } from '@components/Table'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { FaTrash } from 'react-icons/fa6'
import IconButton from '@components/Button/IconButton'
import { useDeleteMobileNumber } from '@api/mobileNumbers'
import Button from '@components/Button/Button'
import { useState } from 'react'
import { useToast } from '@apideck/components'
import { createErrorToast, createSuccessToast } from '@helpers/toast'
import ConfirmationModal from '@components/Modal/ConfirmationModal'

const PhoneNumbersPage = () => {
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const { data: mobileNumbers, isLoading } = useUserMobileNumbers(userId, accessToken || undefined)
  const deleteMobile = useDeleteMobileNumber(accessToken || undefined)
  const createMobile = useCreateMobileNumber(accessToken || undefined)
  const setDefaultMobile = useSetDefaultMobileNumber(accessToken || undefined)
  const [newMobileNumber, setNewMobileNumber] = useState('')
  const { addToast } = useToast()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMobileId, setSelectedMobileId] = useState<number | null>(null)
  const [modalType, setModalType] = useState<'delete' | 'default'>('delete')

  const cleanPhoneNumber = (phone: string): string => {
    // Remove all non-digit characters
    return phone.replace(/\D/g, '')
  }

  const validatePhoneNumber = (phone: string): boolean => {
    const cleaned = cleanPhoneNumber(phone)

    // Check if the number is empty after cleaning
    if (!cleaned) {
      createErrorToast(addToast, 'Please enter a valid phone number')
      return false
    }

    // Check if the number starts with a plus sign (international format)
    if (phone.startsWith('+')) {
      // International format should be between 8 and 15 digits
      if (cleaned.length < 8 || cleaned.length > 15) {
        createErrorToast(addToast, 'International number should be between 8 and 15 digits')
        return false
      }
    } else {
      // Local format (assuming 10 digits for US numbers)
      if (cleaned.length !== 10) {
        createErrorToast(addToast, 'Phone number should be 10 digits')
        return false
      }
    }

    return true
  }

  const handleDeleteMobile = (mobileId: number) => {
    setSelectedMobileId(mobileId)
    setModalType('delete')
    setIsModalOpen(true)
  }

  const handleMakeDefault = (mobileId: number) => {
    setSelectedMobileId(mobileId)
    setModalType('default')
    setIsModalOpen(true)
  }

  const handleModalConfirm = () => {
    if (!selectedMobileId) return

    if (modalType === 'delete') {
      deleteMobile.mutate(
        {
          user_id: userId,
          mobile_id: selectedMobileId
        },
        {
          onSuccess: (response) => {
            if (response.deleted) {
              addToast({
                title: 'Success',
                description: 'Phone number deleted successfully',
                type: 'success'
              })
            } else {
              createErrorToast(addToast, response.message)
            }
          },
          onError: () => {
            createErrorToast(addToast, 'Failed to delete phone number. Please try again.')
          }
        }
      )
    } else {
      setDefaultMobile.mutate(
        {
          user_id: userId,
          mobile_id: selectedMobileId
        },
        {
          onSuccess: (response) => {
            if (response.updated) {
              createSuccessToast(addToast, 'Default phone number updated successfully')
            } else {
              createErrorToast(addToast, response.message)
            }
          },
          onError: () => {
            createErrorToast(addToast, 'Failed to set default phone number. Please try again.')
          }
        }
      )
    }

    setIsModalOpen(false)
    setSelectedMobileId(null)
  }

  const handleAddMobileNumber = () => {
    if (!validatePhoneNumber(newMobileNumber)) {
      return
    }

    if (!createMobile.isPending) {
      createMobile.mutate(
        {
          user_id: userId,
          mobile_number: cleanPhoneNumber(newMobileNumber)
        },
        {
          onSuccess: () => {
            setNewMobileNumber('')
            createSuccessToast(addToast, 'Phone number added successfully')
          },
          onError: () => {
            createErrorToast(addToast, 'Failed to add phone number. Please try again.')
          }
        }
      )
    }
  }

  // Define table columns
  const columns: Column[] = [
    {
      key: 'mobile_number',
      header: 'Phone Number',
      maxWidth: '200px',
      render: (item) => <span className="text-text_color-primary">{item.mobile_number}</span>
    },
    {
      key: 'is_default',
      header: 'Default',
      maxWidth: '100px',
      render: (item) => (
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={item.is_default}
            onChange={() => handleMakeDefault(item.id)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
            disabled={item.is_default}
          />
        </div>
      )
    },
    {
      key: 'delete',
      header: 'Delete',
      maxWidth: '100px',
      render: (item) => (
        <IconButton
          icon={<FaTrash />}
          onClick={() => handleDeleteMobile(item.id)}
          size={5}
          overrideStyle="hover:text-red-600"
        />
      )
    }
  ]

  return (
    <Layout>
      <div className="p-8 h-full">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold mb-4">Phone Numbers</h1>
          <p className="text-text_color-secondary mb-8">
            Manage your phone numbers and add new ones to your account.
          </p>

          {/* Mobile Number Input */}
          <div className="flex gap-4 mb-8">
            <div className="w-[400px]">
              <input
                type="tel"
                value={newMobileNumber}
                onChange={(e) => setNewMobileNumber(e.target.value)}
                placeholder="Enter mobile number (with country code)"
                className="w-full px-4 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newMobileNumber.trim() && !createMobile.isPending) {
                    handleAddMobileNumber()
                  }
                }}
              />
            </div>
            <Button
              text={createMobile.isPending ? 'Adding...' : 'Add Number'}
              onClick={handleAddMobileNumber}
              bg="black"
              disabled={!newMobileNumber.trim() || createMobile.isPending}
            />
          </div>

          <div className="rounded-lg shadow overflow-hidden border border-border_color-primary">
            {isLoading || !mobileNumbers || mobileNumbers.length === 0 ? (
              <div className="flex flex-col h-[300px] items-center justify-center">
                <EmptyLoader size={50} text="No phone numbers yet" />
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={mobileNumbers}
                keyExtractor={(item) => item.id.toString()}
                noDataMessage="No phone numbers found."
                paginated={true}
                defaultItemsPerPage={10}
                paginationClassName="mt-4"
              />
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedMobileId(null)
        }}
        onConfirm={handleModalConfirm}
        title={modalType === 'delete' ? 'Delete Phone Number' : 'Set as Default'}
        message={
          modalType === 'delete'
            ? 'Are you sure you want to delete this phone number? This action cannot be undone.'
            : 'Are you sure you want to set this phone number as your default?'
        }
        confirmText={modalType === 'delete' ? 'Delete' : 'Set as Default'}
      />
    </Layout>
  )
}

export default PhoneNumbersPage
