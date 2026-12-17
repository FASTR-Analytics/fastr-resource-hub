import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Check, Send, X } from 'lucide-react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'

const INPUT = 'w-full bg-white border border-[#C9BFB4] rounded-md px-3 py-2 text-body-sm text-slate-900 resize-none focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-50'

/** Markdown in replies, kept to the panel's type scale. */
const MD = {
  p: (p: any) => <p className="m-0 mb-2 last:mb-0" {...p} />,
  ul: (p: any) => <ul className="m-0 mb-2 pl-5 list-disc" {...p} />,
  ol: (p: any) => <ol className="m-0 mb-2 pl-5 list-decimal" {...p} />,
  li: (p: any) => <li className="mb-0.5" {...p} />,
  strong: (p: any) => <strong className="font-semibold" {...p} />,
  h1: (p: any) => <p className="m-0 mb-2 font-semibold" {...p} />,
  h2: (p: any) => <p className="m-0 mb-2 font-semibold" {...p} />,
  h3: (p: any) => <p className="m-0 mb-2 font-semibold" {...p} />,
  a: (p: any) => <a className="underline text-fastr-primary" target="_blank" rel="noreferrer" {...p} />,
  code: (p: any) => <code className="px-1 rounded-sm bg-slate-100 text-[13px]" {...p} />,
}

export function AIPanel({ locked, onClose }: { locked: boolean; onClose: () => void }) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const messages = useWorkshopStore(s => s.aiMessages)
  const busy = useWorkshopStore(s => s.aiLoading)
  const send = useWorkshopStore(s => s.sendAIMessage)
  const clear = useWorkshopStore(s => s.clearAIMessages)
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [messages, busy])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = () => {
    const text = input.trim()
    if (!text || busy || locked) return
    send(text)
    setInput('')
  }

  return (
    <section aria-labelledby="ai-heading" className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-6 pt-5 pb-3">
        <h2 id="ai-heading" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('wsAI')}</h2>
        {messages.length > 0 && (
          <button type="button" onClick={clear} className="ml-auto text-body-sm text-slate-600 underline hover:text-fastr-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary rounded">
            {L('aiClearChat')}
          </button>
        )}
        <button type="button" onClick={onClose} aria-label={L('acClose')} className={`${messages.length > 0 ? '' : 'ml-auto '}w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary`}>
          <X className="w-4 h-4" aria-hidden />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-6" aria-live="polite">
        {messages.length === 0 ? (
          <div className="text-body-sm text-slate-700">
            <p className="m-0 mb-2">{L('wsAIIntro')}</p>
            <ul className="m-0 pl-5 list-disc grid gap-1.5">
              {(['wsAIEx1', 'wsAIEx2', 'wsAIEx3'] as const).map(k => (
                <li key={k}>
                  <button type="button" disabled={locked} onClick={() => { setInput(L(k)); inputRef.current?.focus() }}
                    className="text-left text-fastr-primary underline hover:text-fastr-primary-dark disabled:no-underline disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary rounded">
                    {L(k)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="list-none m-0 p-0 grid gap-4">
            {messages.map((m, i) => (
              <li key={i} className="text-body-sm text-fastr-ink">
                {m.role === 'user' ? (
                  <p className="m-0 ml-6 px-3 py-2 rounded-md bg-fastr-light whitespace-pre-wrap">{m.content}</p>
                ) : m.failed ? (
                  <p role="alert" className="m-0 text-[#9B1C1C]">{L('wsAIFailed')} {m.content}</p>
                ) : (
                  <div>
                    {m.content && <ReactMarkdown components={MD}>{m.content}</ReactMarkdown>}
                    {m.actions && m.actions.length > 0 && (
                      <ul className="list-none m-0 mt-2 p-0 grid gap-1">
                        {m.actions.map((a, j) => (
                          <li key={j} className={`flex items-start gap-1.5 ${a.ok ? 'text-fastr-primary-dark' : 'text-[#9B1C1C]'}`}>
                            {a.ok ? <Check className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden /> : <X className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden />}
                            <span>{a.summary}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
        {busy && <p className="m-0 mt-4 text-body-sm text-slate-600">{L('wsAIWorking')}</p>}
        <div ref={endRef} className="h-4" />
      </div>

      <form className="px-6 pb-5 pt-3 border-t border-fastr-rule" onSubmit={e => { e.preventDefault(); submit() }}>
        <label htmlFor="ai-input" className="sr-only">{L('wsAIPlaceholder')}</label>
        <textarea id="ai-input" ref={inputRef} rows={3} className={INPUT} placeholder={L('wsAIPlaceholder')} value={input}
          disabled={locked} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }} />
        <div className="mt-2 flex justify-end">
          <button type="submit" className="btn-primary inline-flex items-center gap-1.5" disabled={locked || busy || !input.trim()}>
            <Send className="w-4 h-4" aria-hidden />{L('wsAISend')}
          </button>
        </div>
      </form>
    </section>
  )
}
