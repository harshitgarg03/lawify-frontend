import Link from 'next/link'

import { HOME_PAGE_ROUTE } from '@constants/pages.constants'

const Header = () => {
  return (
    <div className="flex flex-row px-4 py-2 items-center gap-1">
      {/* Lexi Logo */}
      <Link
        href={HOME_PAGE_ROUTE}
        className="text-xl font-medium p-2 hover:bg-bg_color-hover rounded-md"
      >
        Lawify
      </Link>
    </div>
  )
}

export default Header
