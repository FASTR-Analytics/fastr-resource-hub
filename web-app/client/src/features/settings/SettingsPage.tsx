import { useWorkshopStore } from '../../stores/workshop'
import { t } from '../../i18n/translations'

const LANGUAGES = [
  { id: 'en' as const, label: 'English' },
  { id: 'fr' as const, label: 'Français' },
]

export function SettingsPage() {
  const language = useWorkshopStore(s => s.contentLanguage)
  const setLanguage = useWorkshopStore(s => s.setContentLanguage)
  return (
    <div className="h-full overflow-auto">
      <div className="max-w-[720px] mx-auto px-6 py-10">
        <section className="bg-white border border-fastr-rule rounded-lg px-6 py-5">
          <h2 id="ui-lang-heading" className="text-h3 text-fastr-primary-dark m-0 mb-3">{t('settingsLanguage', language)}</h2>
          <div role="radiogroup" aria-labelledby="ui-lang-heading" className="inline-flex border border-fastr-primary rounded-md overflow-hidden">
            {LANGUAGES.map(l => {
              const on = language === l.id
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setLanguage(l.id)}
                  className={`px-4 min-h-[36px] text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary ${on ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-primary-dark'}`}
                >
                  {l.label}
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
