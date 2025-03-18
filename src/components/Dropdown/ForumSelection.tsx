import React from 'react'
import { SearchableDropdown } from '@components/Dropdown'
import Button from '@components/Button/Button'

interface Option {
  value: string
  label: string
}

interface ForumSelectionProps {
  onForumSelect: (forum: Option | null) => void
  onContinue: () => void
  selectedForum: Option | null
}

const ForumSelection: React.FC<ForumSelectionProps> = ({
  onForumSelect,
  onContinue,
  selectedForum
}) => {
  // Forum options (court types)
  const forumOptions: Option[] = [
    { value: 'district-court', label: 'District Court' },
    { value: 'supreme-court', label: 'Supreme Court' },
    { value: 'high-court', label: 'High Court' }
  ]

  return (
    <div className="w-full">
      <h2 className="text-xl font-medium mb-4 text-text_color-primary">Select Court Forum</h2>
      <p className="text-text_color-secondary mb-6">
        Please select the type of court for your case.
      </p>

      <div className="mb-6">
        <SearchableDropdown
          options={forumOptions}
          placeholder="Select court forum..."
          onChange={onForumSelect}
          value={selectedForum}
        />
      </div>

      <Button text="Continue" onClick={onContinue} bg="black" disabled={!selectedForum} />
    </div>
  )
}

export default ForumSelection
