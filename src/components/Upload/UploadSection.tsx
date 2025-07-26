import { FaCloudArrowUp, FaFile, FaXmark } from 'react-icons/fa6'
import { useState } from 'react'
import Button from '@components/Button/Button'
import { uploadToVault } from '@api/upload'
import { createSuccessToast, createErrorToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useVaultFiles } from '@api/vault'

interface UploadSectionProps {
  title?: string
  subtitle?: string
}

interface FileWithDetails {
  file: File
  name: string
  tags: string[]
}

const AVAILABLE_TAGS = ['contract', 'proposal', 'meeting', 'legal', 'client', 'internal']

const UploadSection = ({
  title = 'Upload Documents',
  subtitle = 'Add your documents here.'
}: UploadSectionProps) => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { refetch: refetchVaultFiles } = useVaultFiles(clerkUserId)
  const { addToast } = useToast()
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileWithDetails[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const truncateFileType = (fileType: string, maxLength = 20) => {
    const type = fileType || 'application/octet-stream'
    return type.length > maxLength ? `${type.substring(0, maxLength)}...` : type
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles = Array.from(files).map((file) => ({
        file,
        name: file.name,
        tags: []
      }))
      setSelectedFiles((prev) => [...prev, ...newFiles])
    }
  }

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      const newFiles = Array.from(files).map((file) => ({
        file,
        name: file.name,
        tags: []
      }))
      setSelectedFiles((prev) => [...prev, ...newFiles])
    }
  }

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleNameChange = (index: number, newName: string) => {
    setSelectedFiles((prev) =>
      prev.map((file, i) => (i === index ? { ...file, name: newName } : file))
    )
  }

  const handleTagToggle = (index: number, tag: string) => {
    setSelectedFiles((prev) =>
      prev.map((file, i) => {
        if (i === index) {
          const newTags = file.tags.includes(tag)
            ? file.tags.filter((t) => t !== tag)
            : [...file.tags, tag]
          return { ...file, tags: newTags }
        }
        return file
      })
    )
  }

  const handleUpload = async () => {
    if (!clerkUserId) {
      createErrorToast(addToast, 'Please sign in to upload files')
      return
    }

    setIsUploading(true)
    const uploadPromises = selectedFiles.map(async (fileData) => {
      try {
        const fileUrl = await uploadToVault(fileData.file, fileData.tags, fileData.name)
        if (!fileUrl) {
          throw new Error(`Failed to upload ${fileData.name}`)
        }
        return { success: true, fileData }
      } catch (error) {
        return { success: false, fileData, error }
      }
    })

    const results = await Promise.all(uploadPromises)

    // Filter out successful uploads and keep failed ones
    const failedUploads = results.filter((result) => !result.success)
    const successCount = results.length - failedUploads.length

    // Update the selectedFiles to only contain failed uploads
    setSelectedFiles(failedUploads.map((result) => result.fileData))

    // Show appropriate toast messages
    if (successCount > 0) {
      createSuccessToast(
        addToast,
        `Successfully uploaded ${successCount} ${successCount === 1 ? 'file' : 'files'}`
      )
      // Refetch the vault files list after successful upload
      await refetchVaultFiles()
    }

    if (failedUploads.length > 0) {
      createErrorToast(
        addToast,
        `Failed to upload ${failedUploads.length} ${
          failedUploads.length === 1 ? 'file' : 'files'
        }. Please try again.`
      )
    }

    setIsUploading(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-none">
        <h2 className="text-2xl font-semibold mb-1">{title}</h2>
        <div className="text-text_color-secondary mb-8">{subtitle}</div>

        {/* Drop Zone */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            isDragging
              ? 'border-blue-600 bg-blue-50'
              : 'border-border_color-primary hover:border-blue-600'
          }`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="mb-4">
            <FaCloudArrowUp
              className={`mx-auto h-12 w-12 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`}
            />
          </div>
          <p className="text-sm text-gray-600 mb-2">
            {isDragging ? 'Drop your files here' : 'Drag and drop your files here'}
          </p>
          <p className="text-xs text-gray-500">or</p>
          <label className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors inline-block cursor-pointer">
            Browse Files
            <input
              type="file"
              className="hidden"
              onChange={handleFileSelect}
              multiple
              accept=".pdf,.docx,.doc,.txt,.csv,.xls,.xlsx,.ppt,.pptx"
            />
          </label>
        </div>
      </div>

      {/* File Preview Section */}
      {selectedFiles.length > 0 && (
        <div className="mt-8 flex flex-col flex-1 min-h-0">
          <h3 className="text-lg font-semibold mb-4 flex-none">Selected Files</h3>
          <div
            className="space-y-4 overflow-y-auto flex-1 min-h-0 pr-2 scrollbar-hide"
            style={{ maxHeight: '300px' }}
          >
            {selectedFiles.map((fileData, index) => (
              <div
                key={index}
                className="border border-border_color-primary rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FaFile className="text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {truncateFileType(fileData.file.type)}
                    </span>
                    <span className="text-sm text-gray-600">
                      ({formatFileSize(fileData.file.size)})
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveFile(index)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <FaXmark />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File Name</label>
                  <input
                    type="text"
                    value={fileData.name}
                    onChange={(e) => handleNameChange(index, e.target.value)}
                    className="w-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <div className="flex flex-col gap-3">
                    {/* Predefined Tags */}
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => handleTagToggle(index, tag)}
                          className={`px-3 py-1 rounded-full text-sm ${
                            fileData.tags.includes(tag)
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>

                    {/* Custom Tags Input */}
                    <div className="flex flex-col gap-2">
                      {/* Custom Tags Display */}
                      <div className="flex flex-wrap gap-2">
                        {fileData.tags
                          .filter((tag) => !AVAILABLE_TAGS.includes(tag))
                          .map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 flex items-center gap-1"
                            >
                              {tag}
                              <button
                                onClick={() => handleTagToggle(index, tag)}
                                className="hover:text-red-600 focus:outline-none"
                              >
                                <FaXmark className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Add custom tags"
                        className="w-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyDown={(e) => {
                          if (e.key === ' ' && e.currentTarget.value.trim()) {
                            e.preventDefault()
                            const newTag = e.currentTarget.value.trim().toLowerCase()
                            if (!fileData.tags.includes(newTag)) {
                              handleTagToggle(index, newTag)
                            }
                            e.currentTarget.value = ''
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex w-full justify-center items-center gap-4">
            <div className="bg-gray-100 px-4 py-2 rounded-lg">
              <span className="font-medium">{selectedFiles.length}</span>{' '}
              {selectedFiles.length === 1 ? 'file' : 'files'} ready
            </div>
            <Button
              text={isUploading ? 'Uploading...' : 'Upload'}
              onClick={handleUpload}
              bg="black"
              disabled={isUploading || selectedFiles.length === 0}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default UploadSection
