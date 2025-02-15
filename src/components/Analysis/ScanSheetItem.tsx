import { removeQuotes } from '@helpers/text'
import { ScanSheet } from '@api/scan'
import { useRouter } from 'next/router'

interface ScanSheetItemProps {
  scanSheet: ScanSheet
}

const ScanSheetItem: React.FC<ScanSheetItemProps> = ({ scanSheet }) => {
  const router = useRouter()
  const { id: currentId } = router.query

  const handleClick = () => {
    router.push(`/scansheet/${scanSheet.conversation_id}`)
  }

  return (
    <button
      className={`w-full text-left px-2 py-2 ${
        currentId === scanSheet.conversation_id.toString() ? 'bg-bg_color-hover' : ''
      } hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm`}
      onClick={handleClick}
      aria-label={`Scan sheet: ${scanSheet.name}`}
    >
      <span className="block overflow-hidden whitespace-nowrap overflow-ellipsis max-w-[80%]">
        {removeQuotes(scanSheet.name)}
      </span>
    </button>
  )
}

export default ScanSheetItem
