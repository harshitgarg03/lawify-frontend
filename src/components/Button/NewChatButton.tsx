import { RiChatNewLine } from 'react-icons/ri'
import IconButton from './IconButton'
import { useRouter } from 'next/router'
import { useMessages } from '@hooks/useMessages'
import { NEW_CHAT_PAGE_ROUTE } from '@constants/routes.constants'

const NewChatButton = () => {
  const router = useRouter()
  const { clearMessages } = useMessages()

  const handleNewChatClick = () => {
    clearMessages()
    router.push(NEW_CHAT_PAGE_ROUTE)
  }

  return <IconButton icon={<RiChatNewLine />} onClick={handleNewChatClick} size={6} />
}

export default NewChatButton
