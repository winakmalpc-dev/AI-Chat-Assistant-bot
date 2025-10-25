'use client'

import { useState, useEffect } from 'react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatHistory {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export function useChatHistory() {
  const [histories, setHistories] = useState<ChatHistory[]>([])
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null)

  // Load histories from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('chat-histories')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setHistories(parsed.map((h: any) => ({
          ...h,
          createdAt: new Date(h.createdAt),
          updatedAt: new Date(h.updatedAt),
          messages: h.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        })))
      } catch (error) {
        console.error('Failed to load chat histories:', error)
      }
    }
  }, [])

  // Save histories to localStorage whenever they change
  useEffect(() => {
    if (histories.length > 0) {
      localStorage.setItem('chat-histories', JSON.stringify(histories))
    }
  }, [histories])

  const createNewHistory = (firstMessage: string) => {
    const newHistory: ChatHistory = {
      id: Date.now().toString(),
      title: firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : ''),
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    setHistories(prev => [newHistory, ...prev])
    setCurrentHistoryId(newHistory.id)
    return newHistory
  }

  const addMessage = (historyId: string, message: Message) => {
    setHistories(prev => prev.map(history => {
      if (history.id === historyId) {
        const updatedHistory = {
          ...history,
          messages: [...history.messages, message],
          updatedAt: new Date()
        }
        
        // Update title if this is the first user message
        if (history.messages.length === 0 && message.role === 'user') {
          updatedHistory.title = message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '')
        }
        
        return updatedHistory
      }
      return history
    }))
  }

  const deleteHistory = (historyId: string) => {
    setHistories(prev => prev.filter(h => h.id !== historyId))
    if (currentHistoryId === historyId) {
      setCurrentHistoryId(null)
    }
  }

  const clearAllHistories = () => {
    setHistories([])
    setCurrentHistoryId(null)
    localStorage.removeItem('chat-histories')
  }

  const getCurrentHistory = () => {
    return histories.find(h => h.id === currentHistoryId)
  }

  return {
    histories,
    currentHistoryId,
    setCurrentHistoryId,
    createNewHistory,
    addMessage,
    deleteHistory,
    clearAllHistories,
    getCurrentHistory
  }
}