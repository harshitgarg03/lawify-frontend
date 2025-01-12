import React, { createContext, useContext, useState, ReactNode } from 'react'
import { CaseTemplate } from '@models/case'

export interface ChatTools {
  tool: string | null
  selectedTemplate: CaseTemplate | null
  setTool: (tool: string | null) => void
  setSelectedTemplate: (template: CaseTemplate | null) => void
}

const ChatToolsContext = createContext<ChatTools | null>(null)

interface ChatToolsProviderProps {
  children: ReactNode
}

export function ChatToolsProvider({ children }: ChatToolsProviderProps): JSX.Element {
  const [tool, setTool] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<CaseTemplate | null>(null)

  const contextValue: ChatTools = {
    tool,
    selectedTemplate,
    setTool,
    setSelectedTemplate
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
