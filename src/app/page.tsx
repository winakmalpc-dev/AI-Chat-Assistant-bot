'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MessageCircle, Key, Sparkles, Send, Bot, User, Settings, Shield, Zap, History, Trash2, Plus } from 'lucide-react'
import { useChatHistory } from '@/hooks/use-chat-history'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function Home() {
  const [apiKey, setApiKey] = useState('')
  const [provider, setProvider] = useState<'openai' | 'google' | 'openrouter'>('openrouter')
  const [googleModel, setGoogleModel] = useState('gemini-2.5-flash')
  const [openrouterModel, setOpenrouterModel] = useState('meta-llama/llama-3.2-3b-instruct:free')
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isConfigured, setIsConfigured] = useState(false)
  
  const {
    histories,
    currentHistoryId,
    setCurrentHistoryId,
    createNewHistory,
    addMessage,
    deleteHistory,
    clearAllHistories,
    getCurrentHistory
  } = useChatHistory()

  const currentHistory = getCurrentHistory()
  const messages = currentHistory?.messages || [
    {
      id: '1',
      role: 'assistant' as const,
      content: 'Hello! I\'m your AI assistant. Configure your API key above and start chatting with me. I can help you with a wide range of tasks including writing, coding, analysis, and creative projects.',
      timestamp: new Date()
    }
  ]

  const handleSendMessage = async () => {
    if (!input.trim() || !isConfigured) return

    let historyId = currentHistoryId
    if (!historyId) {
      const newHistory = createNewHistory(input)
      historyId = newHistory.id
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    addMessage(historyId, userMessage)
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          apiKey,
          provider,
          model: provider === 'google' ? googleModel : provider === 'openrouter' ? openrouterModel : undefined
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to send message')
      }

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || 'Sorry, I encountered an error processing your request.',
        timestamp: new Date()
      }

      addMessage(historyId, assistantMessage)
    } catch (error: any) {
      console.error('Send message error:', error)
      
      let errorMessage = 'Sorry, I encountered an error. Please try again.'
      
      // Handle specific error cases
      if (error.message.includes('Invalid API key')) {
        errorMessage = 'Invalid API key. Please check your API key and try again.'
      } else if (error.message.includes('not available in your region')) {
        if (provider === 'openai') {
          errorMessage = 'OpenAI is not available in your region. Try switching to Google AI Studio or OpenRouter.'
        } else if (provider === 'google') {
          errorMessage = 'Google AI Studio is not available in your region. Try switching to OpenAI or OpenRouter.'
        } else if (provider === 'openrouter') {
          errorMessage = 'OpenRouter is not available. Please check your API key or try a different provider.'
        }
      } else if (error.message.includes('Rate limit')) {
        errorMessage = 'API rate limit exceeded. Please wait a moment and try again.'
      } else if (error.message.includes('Insufficient credits')) {
        errorMessage = 'Insufficient credits for this model. Try a free model or add credits to your OpenRouter account.'
      } else if (error.message.includes('Model not available')) {
        errorMessage = 'Selected model is not available. Please try a different model.'
      }
      
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      }
      addMessage(historyId, errorResponse)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfigureAPI = () => {
    if (apiKey.trim()) {
      setIsConfigured(true)
    }
  }

  const handleNewChat = () => {
    setCurrentHistoryId(null)
  }

  const handleSelectHistory = (historyId: string) => {
    setCurrentHistoryId(historyId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Bot className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              AI Chat Assistant
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Power your conversations with OpenAI, Google AI Studio, or OpenRouter. Your keys, your control, your privacy.
          </p>
        </header>

        <div className="grid lg:grid-cols-4 gap-6 max-w-7xl mx-auto animate-fade-in">
          {/* Chat History Sidebar */}
          <div className="lg:col-span-1">
            <Card className="h-fit animate-slide-up">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <History className="h-5 w-5" />
                    Chat History
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleNewChat}
                      className="h-8 w-8 p-0 hover:bg-primary/10"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    {histories.length > 0 && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Clear All History?</DialogTitle>
                            <DialogDescription>
                              This will permanently delete all your chat conversations. This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex gap-2 justify-end mt-4">
                            <Button variant="outline">Cancel</Button>
                            <Button 
                              variant="destructive" 
                              onClick={clearAllHistories}
                            >
                              Clear All
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96 custom-scrollbar">
                  {histories.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      No chat history yet. Start a new conversation!
                    </div>
                  ) : (
                    <div className="space-y-1 p-2">
                      {histories.map((history) => (
                        <div
                          key={history.id}
                          className={`chat-history-item p-3 rounded-lg cursor-pointer group ${
                            currentHistoryId === history.id ? 'active' : ''
                          }`}
                          onClick={() => handleSelectHistory(history.id)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {history.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {history.messages.length} messages
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {history.updatedAt.toLocaleDateString()}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600"
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteHistory(history.id)
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Configuration Panel */}
            <Card className="mt-6 h-fit animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configuration
                </CardTitle>
                <CardDescription>
                  Set up your AI provider and API key
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="provider">AI Provider</Label>
                  <Select value={provider} onValueChange={(value: 'openai' | 'google' | 'openrouter') => setProvider(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openrouter">OpenRouter (Free Models)</SelectItem>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="google">Google AI Studio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {provider === 'google' && (
                  <div className="space-y-2">
                    <Label htmlFor="model">Gemini Model</Label>
                    <Select value={googleModel} onValueChange={setGoogleModel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro</SelectItem>
                        <SelectItem value="gemini-2.5-flash">Gemini 2.5 Flash</SelectItem>
                        <SelectItem value="gemini-2.5-flash-lite">Gemini 2.5 Flash-Lite</SelectItem>
                        <SelectItem value="gemini-2.5-flash-live">Gemini 2.5 Flash Live API</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Choose the Gemini 2.5 model that best fits your needs
                    </p>
                  </div>
                )}

                {provider === 'openrouter' && (
                  <div className="space-y-2">
                    <Label htmlFor="model">OpenRouter Model</Label>
                    <Select value={openrouterModel} onValueChange={setOpenrouterModel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="meta-llama/llama-3.2-3b-instruct:free">🆓 Llama 3.2 3B (Free)</SelectItem>
                        <SelectItem value="meta-llama/llama-3.2-1b-instruct:free">🆓 Llama 3.2 1B (Free)</SelectItem>
                        <SelectItem value="microsoft/phi-3-mini-128k-instruct:free">🆓 Phi-3 Mini 128K (Free)</SelectItem>
                        <SelectItem value="microsoft/phi-3-medium-128k-instruct:free">🆓 Phi-3 Medium 128K (Free)</SelectItem>
                        <SelectItem value="mistralai/mistral-7b-instruct:free">🆓 Mistral 7B (Free)</SelectItem>
                        <SelectItem value="mistralai/mistral-nemo:free">🆓 Mistral Nemo (Free)</SelectItem>
                        <SelectItem value="google/gemma-2-9b-it:free">🆓 Gemma 2 9B (Free)</SelectItem>
                        <SelectItem value="meta-llama/llama-3.1-8b-instruct:free">🆓 Llama 3.1 8B (Free)</SelectItem>
                        <SelectItem value="meta-llama/llama-3.1-70b-instruct:free">🆓 Llama 3.1 70B (Free)</SelectItem>
                        <SelectItem value="anthropic/claude-3-haiku">💎 Claude 3 Haiku</SelectItem>
                        <SelectItem value="openai/gpt-4o-mini">💎 GPT-4o Mini</SelectItem>
                        <SelectItem value="openai/gpt-4o">💎 GPT-4o</SelectItem>
                        <SelectItem value="anthropic/claude-3.5-sonnet">💎 Claude 3.5 Sonnet</SelectItem>
                        <SelectItem value="google/gemini-pro-1.5">💎 Gemini Pro 1.5</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      🆓 Free models available | 💎 Paid models require credits
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder={provider === 'openai' ? "sk-..." : provider === 'google' ? "AIza..." : "sk-or-v1-..."}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-muted-foreground">
                    {provider === 'openai' 
                      ? 'OpenAI keys start with "sk-"' 
                      : provider === 'google' 
                      ? 'Google AI keys start with "AIza"'
                      : 'OpenRouter keys start with "sk-or-v1-"'
                    }
                  </p>
                </div>

                <Button 
                  onClick={handleConfigureAPI} 
                  className="w-full transition-all duration-200 hover:scale-[1.02]"
                  disabled={!apiKey.trim()}
                >
                  <Key className="h-4 w-4 mr-2" />
                  Configure API Key
                </Button>

                {isConfigured && (
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 animate-fade-in">
                    <Shield className="h-4 w-4" />
                    <span>API configured successfully</span>
                  </div>
                )}

                <Separator />

                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Features</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span>Fast responses</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span>Secure & private</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      <span>Multiple AI models</span>
                    </div>
                  </div>
                </div>

                {provider === 'google' && (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm">Gemini 2.5 Models</h3>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="p-2 rounded bg-muted/50">
                        <strong>2.5 Pro:</strong> Most powerful for complex reasoning and advanced tasks
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>2.5 Flash:</strong> Balanced performance and cost-efficiency for wide range of applications
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>2.5 Flash-Lite:</strong> Fastest and most cost-effective for high-frequency tasks
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>2.5 Flash Live:</strong> Enhanced for real-time conversational experiences with streaming
                      </div>
                    </div>
                  </div>
                )}

                {provider === 'openrouter' && (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm">OpenRouter Models</h3>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="p-2 rounded bg-muted/50">
                        <strong>🆓 Free Models:</strong> No cost, rate-limited access to popular open source models
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>💎 Premium Models:</strong> Access to GPT-4, Claude, and other top models
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>Unified API:</strong> Single key for multiple providers and models
                      </div>
                      <div className="p-2 rounded bg-muted/50">
                        <strong>Global Access:</strong> Available worldwide with minimal restrictions
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Demo Examples */}
            <Card className="mt-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <CardHeader>
                <CardTitle className="text-lg">Try These Examples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Explain quantum computing in simple terms",
                  "Write a Python function to sort a list",
                  "Create a healthy meal plan for one day",
                  "Help me brainstorm ideas for a startup"
                ].map((example, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full text-left justify-start h-auto p-2 transition-all duration-200 hover:scale-[1.02] hover:border-primary/30"
                    onClick={() => setInput(example)}
                    disabled={!isConfigured}
                  >
                    <span className="text-xs">{example}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Troubleshooting */}
            <Card className="mt-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader>
                <CardTitle className="text-lg">Troubleshooting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <strong>API Key Issues:</strong> Ensure your API key is valid and has sufficient credits
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <strong>Region Restrictions:</strong> OpenRouter works globally, OpenAI/Google may have restrictions
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <strong>Free Models:</strong> OpenRouter offers free models with rate limits
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <strong>Rate Limits:</strong> Wait a moment if you encounter rate limit errors
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <Card className="h-[600px] flex flex-col animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    {currentHistory ? currentHistory.title : 'New Chat'}
                  </CardTitle>
                  {isConfigured && (
                    <Badge variant="secondary" className="text-xs animate-pulse-slow">
                      {provider === 'openai' ? 'OpenAI' : provider === 'google' ? (() => {
                        const parts = googleModel.split('-')
                        if (parts.length >= 3) {
                          return `Gemini ${parts[1]}.${parts[2]}`
                        }
                        return 'Gemini 2.5'
                      })() : (() => {
                        const modelName = openrouterModel.split(':')[0].split('/').pop()
                        return `OpenRouter - ${modelName}`
                      })()}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages Area */}
                <ScrollArea className="flex-1 p-4 custom-scrollbar">
                  <div className="space-y-4">
                    {messages.map((message, index) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 message-enter ${
                          message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <div
                          className={`flex gap-3 chat-bubble ${
                            message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                          }`}
                        >
                          <div className="flex-shrink-0">
                            {message.role === 'user' ? (
                              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                <User className="h-4 w-4 text-primary-foreground" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                                <Bot className="h-4 w-4 text-secondary-foreground" />
                              </div>
                            )}
                          </div>
                          <div
                            className={`rounded-lg p-3 ${
                              message.role === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex gap-3 justify-start">
                        <div className="flex gap-3 max-w-[80%]">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                              <Bot className="h-4 w-4 text-secondary-foreground" />
                            </div>
                          </div>
                          <div className="rounded-lg p-3 bg-muted">
                            <div className="typing-indicator">
                              <div className="typing-dot"></div>
                              <div className="typing-dot"></div>
                              <div className="typing-dot"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder={isConfigured ? "Type your message..." : "Configure your API key first..."}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSendMessage()
                        }
                      }}
                      className="flex-1 min-h-[40px] max-h-32 resize-none transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                      disabled={!isConfigured || isLoading}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!input.trim() || !isConfigured || isLoading}
                      size="icon"
                      className="flex-shrink-0 transition-all duration-200 hover:scale-[1.02]"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send, Shift+Enter for new line
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 text-sm text-muted-foreground">
          <p>Your API keys are stored locally and never sent to our servers.</p>
          <p className="mt-1">Powered by OpenAI & Google AI Studio</p>
        </footer>
      </div>
    </div>
  )
}