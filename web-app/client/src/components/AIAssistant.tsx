import { useState, useRef, useEffect } from 'react'
import { useWorkshopStore } from '../stores/workshop'
import { Send, Trash2, Sparkles, CheckCircle } from 'lucide-react'
import { t } from '../i18n/translations'

export function AIAssistant() {
  const { aiMessages, aiLoading, sendAIMessage, clearAIMessages, currentWorkshopId, contentLanguage: lang } = useWorkshopStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || aiLoading) return

    sendAIMessage(input.trim())
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  if (!currentWorkshopId) {
    return (
      <div className="h-full flex items-center justify-center p-4 text-center">
        <div>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gray-100 mb-3">
            <Sparkles className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">{t('aiSelectWorkshop', lang)}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {aiMessages.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-12 px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-fastr-light mb-3">
              <Sparkles className="w-6 h-6 text-fastr-secondary" />
            </div>
            <p className="font-medium text-gray-500">{t('aiIntro', lang)}</p>
            <ul className="mt-3 text-xs space-y-1.5 text-gray-400">
              <li>{t('aiExample1', lang)}</li>
              <li>{t('aiExample2', lang)}</li>
              <li>{t('aiExample3', lang)}</li>
            </ul>
          </div>
        ) : (
          aiMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-fastr-primary to-fastr-primary-light text-white shadow-sm'
                    : 'bg-white text-gray-800 border border-gray-200 shadow-sm'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>

                {/* Show actions taken */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-200 space-y-1">
                    {msg.actions.map((action, i) => (
                      <div key={i} className={`flex items-start gap-1.5 text-xs ${action.ok ? 'text-green-600' : 'text-red-700'}`}>
                        <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        <span>{action.summary}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {aiLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-sm">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-fastr-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-fastr-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-fastr-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Clear button */}
      {aiMessages.length > 0 && (
        <div className="px-3 py-1 border-t border-gray-100">
          <button
            onClick={clearAIMessages}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
          >
            <Trash2 className="w-3 h-3" />
            {t('aiClearChat', lang)}
          </button>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-gray-100">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('aiInputPlaceholder', lang)}
            rows={2}
            className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-fastr-primary/20 focus:border-fastr-primary"
          />
          <button
            type="submit"
            disabled={!input.trim() || aiLoading}
            aria-label={t('sendMessage', lang)}
            className="px-3 py-2 bg-fastr-primary text-white rounded-lg hover:bg-fastr-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  )
}
