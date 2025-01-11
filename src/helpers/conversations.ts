import { Conversation, ConversationGroups } from '@models/conversations'

export const categorizeConversations = (conversations: Conversation[]): ConversationGroups => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const pastWeekDate = new Date(today)
  pastWeekDate.setDate(pastWeekDate.getDate() - 7)
  const pastMonthDate = new Date(today)
  pastMonthDate.setDate(pastMonthDate.getDate() - 30)

  const categorized: ConversationGroups = {
    1: {
      name: 'today',
      conversations: []
    },
    2: {
      name: 'yesterday',
      conversations: []
    },
    3: {
      name: 'past week',
      conversations: []
    },
    4: {
      name: 'past month',
      conversations: []
    }
  }

  const yearMap: Record<string, number> = {}

  conversations.forEach((conversation) => {
    const conversationDate = new Date(conversation.updated_at)
    const conversationDayStart = new Date(
      conversationDate.getFullYear(),
      conversationDate.getMonth(),
      conversationDate.getDate()
    )

    if (conversationDayStart.getTime() === today.getTime()) {
      categorized[1].conversations.push(conversation)
    } else if (conversationDayStart.getTime() === yesterday.getTime()) {
      categorized[2].conversations.push(conversation)
    } else if (conversationDate >= pastWeekDate && conversationDate < yesterday) {
      categorized[3].conversations.push(conversation)
    } else if (conversationDate >= pastMonthDate && conversationDate < pastWeekDate) {
      categorized[4].conversations.push(conversation)
    } else {
      const year = conversationDate.getFullYear().toString()
      if (!yearMap[year]) {
        yearMap[year] = Object.keys(categorized).length + 1
        categorized[yearMap[year]] = {
          name: year,
          conversations: []
        }
      }
      categorized[yearMap[year]].conversations.push(conversation)
    }
  })

  // Sort conversations within each category by updated_at (newest first)
  const sortByDate = (a: Conversation, b: Conversation) =>
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()

  // Sort all categories
  Object.values(categorized).forEach((group) => {
    group.conversations.sort(sortByDate)
  })

  //   get rid of empty categories
  Object.keys(categorized).forEach((key) => {
    const index = parseInt(key)
    if (categorized[index].conversations.length === 0) {
      delete categorized[index]
    }
  })

  return categorized
}
