import Button from '@components/Button/Button'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { UserButton } from '@clerk/nextjs'
import { FiSidebar } from 'react-icons/fi'
import IconButton from '@components/Button/IconButton'
import { useDispatch, useSelector } from 'react-redux'
import { toggleSidebar } from '@redux/slices/configSlice'
import { RootState } from '@redux/store'
import NewChatButton from '@components/Button/NewChatButton'
import { NEW_CHAT_PAGE_ROUTE } from '@constants/routes.constants'

const Header = () => {
  const { isSignedIn } = useAuth()
  const dispatch = useDispatch()
  const { isSidebarOpen } = useSelector((state: RootState) => state.config)

  const handleSidebarClick = () => {
    dispatch(toggleSidebar())
  }

  return (
    <div className="flex flex-row px-4 py-2 items-center gap-1">
      {/* Side Bar Button */}
      {isSignedIn && !isSidebarOpen && (
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />
      )}

      {/* New Chat Button */}
      {!isSidebarOpen && <NewChatButton />}

      {/* Donna Logo */}
      <Link
        href={NEW_CHAT_PAGE_ROUTE}
        className="text-xl font-medium p-2 hover:bg-bg_color-hover rounded-md"
      >
        Donna
      </Link>

      <div className="ml-auto flex gap-2">
        {isSignedIn ? (
          // User Button
          <>
            <UserButton />
          </>
        ) : (
          // Sign In Button
          <>
            <Link href="/sign-in">
              <Button text="Sign In" bg="black" />
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

export default Header
