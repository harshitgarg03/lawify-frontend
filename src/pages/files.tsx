import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAppDispatch, useAppSelector } from '@redux/store'
import {
  selectUploadedFiles,
  selectFilesCount,
  selectIsProcessingFiles,
  selectFilesError,
  addProcessedFiles,
  removeFile,
  setProcessing,
  setError
} from '@redux/slices/filesSlice'
import { processFiles, validateFiles, formatFileSize } from '@helpers/fileProcessing'
import {
  FaCloudArrowUp,
  FaFile,
  FaXmark,
  FaFileImage,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint
} from 'react-icons/fa6'

interface SimpleUploadSectionProps {
  onFilesUploaded: (files: FileList) => void
}

const SimpleUploadSection: React.FC<SimpleUploadSectionProps> = ({ onFilesUploaded }) => {
  const [isDragging, setIsDragging] = useState(false)

  const handleFileProcess = (files: FileList) => {
    onFilesUploaded(files)
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files.length > 0) {
      handleFileProcess(files)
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
      handleFileProcess(files)
    }
  }

  return (
    <div className="flex flex-col h-96">
      <h2 className="text-xl font-semibold mb-3 text-text_color-primary">Upload Documents</h2>
      <p className="text-text_color-secondary mb-6">Drag and drop your files or browse to upload</p>

      {/* Drop Zone */}
      <div
        className={`flex-1 border-2 border-dashed rounded-lg p-4 pb-6 text-center transition-colors flex flex-col items-center justify-center ${
          isDragging ? 'border-sage-400 bg-sage-50/50' : 'border-sage-200 hover:border-sage-400'
        }`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="mb-4">
          <FaCloudArrowUp
            className={`mx-auto h-12 w-12 ${isDragging ? 'text-sage-600' : 'text-sage-400'}`}
          />
        </div>
        <p className="text-lg text-text_color-primary mb-2">
          {isDragging ? 'Drop your files here' : 'Drag and drop your files here'}
        </p>
        <p className="text-sm text-text_color-secondary mb-4">or</p>
        <label className="px-6 py-3 bg-sage-400 text-white rounded-full hover:bg-sage-500 transition-colors cursor-pointer">
          Browse Files
          <input
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            multiple
            accept=".pdf,.docx,.doc,.txt,.csv,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
          />
        </label>
        <p className="text-xs text-text_color-tertiary mt-4">
          Supports PDF, Word, Excel, PowerPoint, text files, and images
        </p>
      </div>
    </div>
  )
}

interface SimpleFileListProps {
  files: any[]
  onRemoveFile: (id: string) => void
}

const SimpleFileList: React.FC<SimpleFileListProps> = ({ files, onRemoveFile }) => {
  const getFileIcon = (type: string) => {
    if (type.includes('image')) return <FaFileImage className="w-5 h-5 text-sage-600" />
    if (type.includes('pdf')) return <FaFilePdf className="w-5 h-5 text-sage-600" />
    if (type.includes('word') || type.includes('document'))
      return <FaFileWord className="w-5 h-5 text-sage-600" />
    if (type.includes('excel') || type.includes('spreadsheet'))
      return <FaFileExcel className="w-5 h-5 text-sage-600" />
    if (type.includes('powerpoint') || type.includes('presentation'))
      return <FaFilePowerpoint className="w-5 h-5 text-sage-600" />
    return <FaFile className="w-5 h-5 text-sage-600" />
  }

  return (
    <div className="flex flex-col h-96">
      <h2 className="text-xl font-semibold mb-3 text-text_color-primary">Uploaded Documents</h2>
      <p className="text-text_color-secondary mb-6">
        {files.length === 0
          ? 'Your uploaded documents will appear here'
          : `${files.length} document${files.length === 1 ? '' : 's'} uploaded`}
      </p>

      {files.length === 0 ? (
        <div className="flex-1 border-2 border-dashed border-sage-200 rounded-lg p-4 pb-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center mb-4">
            <FaFile className="w-6 h-6 text-sage-600" />
          </div>
          <h3 className="text-lg font-semibold text-text_color-primary mb-2">
            No files uploaded yet
          </h3>
          <p className="text-text_color-secondary">Upload your first document to see it here</p>
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto pr-2 pb-4 scrollbar-hide">
          {files.map((file) => (
            <div
              key={file.id}
              className="bg-white/60 backdrop-blur-sm border border-sage-200/50 rounded-lg p-4 hover:bg-white/80 transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-1">{getFileIcon(file.type)}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-text_color-primary truncate mb-1">
                      {file.name}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-text_color-secondary">
                      <span>{formatFileSize(file.size)}</span>
                      <span>•</span>
                      <span>{file.uploadedAt.toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveFile(file.id)}
                  className="ml-3 p-2 text-sage-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove file"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const FilesPage = () => {
  const router = useRouter()
  const dispatch = useAppDispatch()

  // Redux selectors
  const uploadedFiles = useAppSelector(selectUploadedFiles)
  const filesCount = useAppSelector(selectFilesCount)
  const isProcessing = useAppSelector(selectIsProcessingFiles)
  const filesError = useAppSelector(selectFilesError)

  const handleFilesUploaded = async (files: FileList) => {
    try {
      dispatch(setProcessing(true))

      // Validate files before processing
      const validationErrors = validateFiles(Array.from(files), uploadedFiles)
      if (validationErrors.length > 0) {
        const errorMessage = validationErrors
          .map((err) => `${err.fileName}: ${err.error}`)
          .join('; ')
        dispatch(setError(errorMessage))
        return
      }

      // Process files to Base64
      const processedFiles = await processFiles(files)
      dispatch(addProcessedFiles(processedFiles))
    } catch (error) {
      console.error('Error processing files:', error)
      dispatch(setError(error instanceof Error ? error.message : 'Failed to process files'))
    }
  }

  const handleRemoveFile = (fileId: string) => {
    dispatch(removeFile(fileId))
  }

  // Extract header into separate component
  const headerPanel = (
    <div className="text-center py-8 bg-bg_color-page">
      <h1 className="text-3xl md:text-4xl font-semibold">
        <span className="text-text_color-primary">Upload Your</span>{' '}
        <span className="text-sage-600">Documents</span>
      </h1>
      <p className="text-xl font-light text-text_color-secondary mt-4 max-w-2xl mx-auto">
        Add your legal documents to help us provide better guidance
      </p>
    </div>
  )

  return (
    <>
      <Head>
        <title>Upload Documents - Lawify</title>
        <meta name="description" content="Upload and manage your legal documents" />
        <meta property="og:title" content="Upload Documents - Lawify" />
        <meta property="og:description" content="Upload and manage your legal documents" />
      </Head>

      <Layout showStepIndicator={true} currentStepId="upload" topPanel={headerPanel}>
        <div className="w-full h-full relative">
          {/* Background Elements - Sage Green Design System */}
          <div className="absolute inset-0 bg-bg_color-page">
            {/* Subtle texture pattern */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%238da58b' fill-opacity='0.03'%3E%3Ccircle cx='20' cy='20' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat'
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full px-4 py-8">
            {/* Middle Section - Cards */}
            <div className="flex-1 flex flex-col justify-center">
              {/* Error Display */}
              {filesError && (
                <div className="max-w-4xl mx-auto mb-6">
                  <div className="bg-red-50/85 backdrop-blur-sm rounded-xl p-4 border border-red-200 shadow-lg">
                    <div className="flex items-start gap-3">
                      <div className="text-red-500 mt-0.5">
                        <FaXmark className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-red-700 mb-1">Upload Error</h3>
                        <p className="text-sm text-red-600">{filesError}</p>
                        <button
                          onClick={() => dispatch(setError(''))}
                          className="mt-2 text-xs text-red-500 hover:text-red-700 underline"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Two-column layout */}
              <div className="max-w-7xl mx-auto w-full">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left Column - Upload Section */}
                  <div className="bg-white/40 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-4">
                    <SimpleUploadSection onFilesUploaded={handleFilesUploaded} />
                  </div>

                  {/* Right Column - Uploaded Files */}
                  <div className="bg-white/40 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-4">
                    <SimpleFileList files={uploadedFiles} onRemoveFile={handleRemoveFile} />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section - Navigation buttons */}
            <div className="flex justify-center gap-4">
              <button
                onClick={() => router.push('/conversation')}
                className="px-6 py-3 bg-white/80 text-text_color-primary border border-sage-200/50 rounded-full hover:bg-white hover:shadow-md transition-all duration-300"
              >
                Back to Conversation
              </button>
              <button
                onClick={() => router.push('/advice')}
                className={`px-6 py-3 rounded-full hover:shadow-md transition-all duration-300 ${
                  isProcessing
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-sage-400 text-white hover:bg-sage-500'
                }`}
                disabled={isProcessing}
              >
                {isProcessing
                  ? 'Processing Files...'
                  : filesCount === 0
                  ? 'Continue to Advice'
                  : `Continue to Advice (${filesCount} files)`}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}

export default FilesPage
