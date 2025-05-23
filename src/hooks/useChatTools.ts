import React, { createContext, useContext, useState, ReactNode } from 'react'
import { CaseTemplate } from '@models/case'

export interface ChatTools {
  tool: string | null
  selectedCase: CaseTemplate | null
  setTool: (tool: string | null) => void
  setSelectedCase: (template: CaseTemplate | null) => void
}

const ChatToolsContext = createContext<ChatTools | null>(null)

interface ChatToolsProviderProps {
  children: ReactNode
}

export function ChatToolsProvider({ children }: ChatToolsProviderProps): React.ReactElement {
  const [tool, setTool] = useState<string | null>(null)
  const [selectedCase, setSelectedCase] = useState<CaseTemplate | null>(null)

  const contextValue: ChatTools = {
    tool,
    selectedCase,
    setTool,
    setSelectedCase
  }

  return React.createElement(ChatToolsContext.Provider, { value: contextValue }, children)
}

export function useChatTools(): ChatTools {
  const context = useContext(ChatToolsContext)

  if (!context) {
    throw new Error('useChatTools must be used within a ChatToolsProvider')
  }

  return context
}
