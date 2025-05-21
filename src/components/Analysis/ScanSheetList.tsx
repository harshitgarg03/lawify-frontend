import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useScanSheets, categorizeScanSheets, ScanSheet } from '@api/scan'
import EmptyLoader from '@components/Loader/EmptyLoader'
import { FiSearch } from 'react-icons/fi'
import ScanSheetItem from './ScanSheetItem'
import { capitalizeWords } from '@helpers/text'

const ScanSheetList = () => {
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const { data: scanSheets, isLoading } = useScanSheets(userId, accessToken || undefined)

  const empty = !scanSheets || scanSheets.length === 0

  return (
    <div className="flex flex-col flex-grow">
      {/* Show empty loader if no scan sheets are found */}
      {(isLoading || empty) && (
        <div className="flex flex-col h-full items-center justify-center">
          <EmptyLoader size={50} text="No scan sheets yet" />
        </div>
      )}

      {/* Show scan sheets if they are found */}
      {!empty && (
        <div className="flex flex-col">
          {/* Title */}
          <div className="flex flex-row items-center gap-2 px-2 mt-4">
            <FiSearch className="w-5 h-5" />
            <span className="text-sm font-medium">Scan Sheets</span>
          </div>

          {/* Categorized Scan Sheets */}
          {Object.values(categorizeScanSheets(scanSheets)).map((group) => (
            <div key={group.name} className="flex flex-col mt-4">
              <div className="text-sm font-semibold px-2 py-2 mt-2">
                {capitalizeWords(group.name)}
              </div>
              {group.scanSheets.map((sheet: ScanSheet) => (
                <ScanSheetItem key={sheet.conversation_id} scanSheet={sheet} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ScanSheetList
