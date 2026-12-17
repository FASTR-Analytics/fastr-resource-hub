import { ReactNode } from 'react'
import { TopBar } from './TopBar'
import { t } from '../../i18n/translations'

export type SidebarNavId = 'workshops' | 'library' | 'settings'

interface AppShellProps {
  activeNav: SidebarNavId
  onNavChange: (id: SidebarNavId) => void
  workshopsLabel: string
  libraryLabel: string
  settingsLabel: string
  language: 'en' | 'fr' | 'pt'
  onLanguageChange: (lang: 'en' | 'fr' | 'pt') => void
  signOutLabel: string
  onSignOut: () => void
  /** Screens with their own heading or toolbar skip the section bar. */
  hideTopBar?: boolean
  // section bar (Library, Settings)
  section: string
  breadcrumb?: string
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  primaryAction?: ReactNode
  topbarActions?: ReactNode
  children: ReactNode
  // Accepted for compatibility with callers from the sidebar layout; unused.
  sidebarFooterExtra?: ReactNode
  sidebarCollapsed?: boolean
  onToggleSidebar?: () => void
  collapseLabel?: string
  expandLabel?: string
}

const LANGUAGES: { id: 'en' | 'fr'; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
]

/** Deep green header with the three sections, then the page. */
export function AppShell(props: AppShellProps) {
  const nav: { id: SidebarNavId; label: string }[] = [
    { id: 'workshops', label: props.workshopsLabel },
    { id: 'library', label: props.libraryLabel },
    { id: 'settings', label: props.settingsLabel },
  ]
  return (
    <div className="h-screen flex flex-col bg-fastr-light-warm">
      <header className="h-14 flex-shrink-0 bg-fastr-primary-dark text-white flex items-stretch px-6 gap-8">
        <div className="flex items-center font-display font-semibold text-[17px] tracking-tight whitespace-nowrap">
          FASTR Deck Builder
        </div>
        <nav className="flex items-stretch gap-1" aria-label="Sections">
          {nav.map(item => {
            const active = props.activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => props.onNavChange(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`px-3 text-body-sm border-b-[3px] -mb-px focus-visible:outline-none focus-visible:bg-white/10 ${
                  active ? 'border-white font-semibold text-white' : 'border-transparent text-[#D6ECE9] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <label className="sr-only" htmlFor="ui-language">{t('libLanguage', props.language)}</label>
          <select
            id="ui-language"
            value={props.language === 'pt' ? 'en' : props.language}
            onChange={e => props.onLanguageChange(e.target.value as 'en' | 'fr')}
            className="bg-transparent text-body-sm text-white border border-white/30 rounded-md px-2 min-h-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary"
          >
            {LANGUAGES.map(l => (
              <option key={l.id} value={l.id} className="text-slate-900">{l.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={props.onSignOut}
            className="text-body-sm text-[#D6ECE9] hover:text-white min-h-[32px] px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary rounded"
          >
            {props.signOutLabel}
          </button>
        </div>
      </header>
      {!props.hideTopBar && (
        <TopBar
          section={props.section}
          breadcrumb={props.breadcrumb}
          searchPlaceholder={props.searchPlaceholder}
          searchValue={props.searchValue}
          onSearchChange={props.onSearchChange}
          primaryAction={props.primaryAction}
          actions={props.topbarActions}
        />
      )}
      <div className="flex-1 min-h-0 overflow-hidden">{props.children}</div>
    </div>
  )
}
