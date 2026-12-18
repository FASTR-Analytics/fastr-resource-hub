/* FASTR Deck Builder — UI kit components (December 2026 app).
   Class names follow web-app/client/src/features/. Colors come only from
   the fastr.* theme in index.html (= tailwind.config.js) and the slate
   text shades listed as --fastr-web-text* in colors_and_type.css. */

const { useState } = React;

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary';
const COVER_BG = '../../assets/backgrounds/cover_slide_clean.png';

// ---------- Icons (Lucide paths, stroke 2) ----------
function Icon({ d, className = 'w-4 h-4', children }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d ? <path d={d} /> : children}
    </svg>
  );
}
const ChevronLeft = p => <Icon {...p} d="m15 18-6-6 6-6" />;
const ChevronRight = p => <Icon {...p} d="m9 18 6-6-6-6" />;
const ChevronDown = p => <Icon {...p} d="m6 9 6 6 6-6" />;
const Plus = p => <Icon {...p}><path d="M5 12h14" /><path d="M12 5v14" /></Icon>;
const X = p => <Icon {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icon>;
const MoreHorizontal = p => <Icon {...p}><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></Icon>;
const PanelRightClose = p => <Icon {...p}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path d="m8 9 3 3-3 3" /></Icon>;

// ---------- Sample data ----------
const DECKS = [
  { name: 'FASTR Advanced Refresher Workshop - Kenya', country: 'Kenya', language: 'English', days: 2, edited: 'Today, 14:00', editedLong: 'Edited today, 14:00' },
  { name: "Atelier pour l'institutionnalisation de FASTR en Mauritanie", country: 'Mauritania', language: 'French', days: 5, edited: '22 Oct', editedLong: 'Edited 22 Oct' },
  { name: 'FASTR Admin Webinar (copy)', country: '', language: 'English', days: 1, edited: '2 Oct', editedLong: 'Edited 2 Oct' },
  { name: 'Formation FASTR - Tchad', country: 'Chad', language: 'French', days: 2, edited: '14 Nov' },
  { name: 'FASTR Data Use Workshop - Sierra Leone', country: 'Sierra Leone', language: 'English', days: 3, edited: '30 Sep' },
];

const WAYS = [
  { title: '1-day FASTR introduction', desc: 'A ready agenda you can adjust after (1 day)' },
  { title: 'Describe it to the AI', desc: 'Say who it is for and what each day should cover' },
  { title: 'Copy a past deck', desc: 'Choose a deck from the list' },
  { title: 'Blank', desc: 'Empty days with opening and closing slides' },
];

const HANDOUTS = ['Log in to the platform', 'Make a folder for your work', 'Take a first look with Explore', 'Data quality assessment', 'Data quality adjustment', 'Service utilization'];

const DAYS = [
  {
    day: 1, start: '09:00', sessions: [
      { start: '09:00', name: 'FASTR Advanced Refresher Workshop - Kenya' },
      { start: '09:00', name: 'Welcome and Opening Remarks', min: '10 min' },
      { start: '09:10', name: 'Introductions', min: '15 min' },
      { start: '09:25', name: 'Day 1 Agenda', min: '5 min' },
      { start: '09:30', name: 'Workshop Objectives', min: '5 min' },
      { start: '09:35', name: 'Expectations', min: '15 min' },
      { start: '10:25', name: 'Introduction to FASTR', min: '53 min', module: true },
      { start: '11:18', name: 'Identify Questions & Indicators', min: '1 h 15', module: true },
      { start: '12:33', name: 'Tea Break', min: '15 min' },
      { start: '12:48', name: 'Data Extraction', min: '1 h 45', module: true },
      { start: '14:33', name: 'Lunch Break', min: '1 h' },
      { start: '15:48', name: 'End of Day 1', min: '5 min' },
    ],
  },
  {
    day: 2, start: '09:00', sessions: [
      { start: '09:00', name: 'Day 2' },
      { start: '09:00', name: 'Recap: Day 1', min: '10 min' },
      { start: '09:10', name: 'Day 2 Agenda', min: '5 min' },
      { start: '09:15', name: 'Day 1 Recap & Q&A', min: '20 min' },
      { start: '09:35', name: 'Data Quality Assessment', min: '40 min', module: true, current: true },
      { start: '10:15', name: 'Tea Break', min: '15 min' },
      { start: '10:30', name: 'Data Quality Adjustment', min: '45 min', module: true },
    ],
  },
];

const PARTS = [
  'FASTR analytical pipeline', 'FASTR approach to data quality', 'Rationale for data quality assessment',
  'Objectives of data quality assessment', 'Indicator completeness', 'Indicator completeness output',
  'Outlier detection', 'Outlier detection output', 'Internal consistency', 'Internal consistency output',
  'Data quality summary score', 'Overall data quality score output', 'Mean DQA score output',
];
const SLIDES = ['Data Quality Assessment', ...PARTS];

const MODULES = [
  { name: 'Introduction to FASTR', full: 18, short: 9 },
  { name: 'Data Quality Assessment', full: 22, short: 14 },
  { name: 'Data Quality Adjustment', full: 16, short: 8 },
  { name: 'Data Analysis', full: 31, short: 15 },
  { name: 'Survey & HFA', full: 12 },
];

// ================================================================
// Home
// ================================================================
function AppHeader({ active = 'Decks' }) {
  return (
    <header className="h-14 flex-shrink-0 bg-fastr-primary-dark text-white flex items-stretch px-6 gap-8">
      <div className="flex items-center font-display font-semibold text-[17px] tracking-tight whitespace-nowrap">FASTR Deck Builder</div>
      <nav className="flex items-stretch gap-1" aria-label="Sections">
        {['Decks', 'Library', 'Settings'].map(label => (
          <button key={label} type="button" aria-current={active === label ? 'page' : undefined}
            className={`px-3 text-body-sm border-b-[3px] focus-visible:outline-none focus-visible:bg-white/10 ${
              active === label ? 'border-white font-semibold text-white' : 'border-transparent text-fastr-header-muted hover:text-white'}`}>
            {label}
          </button>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-4">
        <select aria-label="Language" className="bg-transparent text-body-sm text-white border border-white/30 rounded-md px-2 min-h-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary">
          <option className="text-slate-900">English</option>
          <option className="text-slate-900">Français</option>
        </select>
        <button type="button" className="text-body-sm text-fastr-header-muted hover:text-white min-h-[32px] px-1 rounded">Sign out</button>
      </div>
    </header>
  );
}

const H2 = 'font-display text-[26px] leading-tight font-bold text-fastr-primary-dark m-0';

function DeckCover({ name }) {
  return (
    <span aria-hidden className="block aspect-video rounded-sm bg-fastr-primary bg-cover bg-center p-3.5 overflow-hidden"
      style={{ backgroundImage: `url(${COVER_BG})` }}>
      <span className="font-display font-semibold text-[13px] leading-snug text-white line-clamp-3 max-w-[85%]">{name}</span>
    </span>
  );
}

function HandoutThumb({ title }) {
  return (
    <a href="#home" title={title} className="block focus-ring rounded-sm">
      <span className="block aspect-[1/1.41] border border-fastr-rule bg-white rounded-sm px-2.5 py-3">
        <span className="block h-px bg-fastr-secondary mb-2" />
        <span className="block font-display font-semibold text-[7px] leading-tight text-fastr-primary-dark mb-2">{title}</span>
        {[90, 70, 84, 60, 76].map((w, i) => <span key={i} className="block h-[3px] bg-fastr-rule mb-1.5" style={{ width: `${w}%` }} />)}
        <span className="block h-7 bg-fastr-light mt-2" />
      </span>
    </a>
  );
}

function Home({ onOpen }) {
  const [query, setQuery] = useState('');
  const rows = DECKS.filter(d => (d.name + ' ' + d.country).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="h-screen flex flex-col bg-fastr-light-warm">
      <AppHeader />
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="max-w-[1120px] mx-auto px-6 pt-10 pb-16">
          <div className="grid gap-14 grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
            <section>
              <h2 className={`${H2} mb-4`}>New workshop deck</h2>
              <ul className="list-none m-0 p-0">
                {WAYS.map(w => (
                  <li key={w.title} className="border-b border-fastr-rule">
                    <button type="button" className="group w-full text-left py-3.5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 items-center focus-ring rounded-sm">
                      <span>
                        <span className="block font-semibold text-fastr-primary-dark group-hover:underline">{w.title}</span>
                        <span className="block text-body-sm text-slate-600">{w.desc}</span>
                      </span>
                      <span className="text-body-sm font-semibold text-fastr-primary">Start</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <div className="min-w-0">
              <section>
                <h2 className={`${H2} mb-4`}>Continue</h2>
                <ul className="list-none m-0 p-0 grid grid-cols-3 gap-6">
                  {DECKS.slice(0, 3).map(d => (
                    <li key={d.name} className="min-w-0">
                      <button type="button" onClick={onOpen} className="group block w-full text-left focus-ring rounded-sm">
                        <DeckCover name={d.name} />
                        <span className="block mt-2.5 font-semibold text-fastr-primary-dark group-hover:underline line-clamp-2">{d.name}</span>
                      </button>
                      <p className="m-0 mt-1 text-body-sm text-slate-600">
                        {[d.country, d.language, d.days === 1 ? '1 day' : `${d.days} days`].filter(Boolean).join(', ')}
                        <br />{d.editedLong}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-10">
                <div className="flex items-center gap-3 mb-3.5">
                  <h2 className="font-display text-[18px] font-semibold text-fastr-primary-dark m-0 mr-auto">Slides and handouts</h2>
                  <button type="button" className="btn-secondary">Slides</button>
                  <button type="button" className="btn-secondary">Handouts</button>
                </div>
                <ul className="list-none m-0 p-0 grid grid-cols-6 gap-3">
                  {HANDOUTS.map(h => <li key={h}><HandoutThumb title={h} /></li>)}
                </ul>
              </section>
            </div>
          </div>

          <section className="mt-12 pt-6 border-t border-fastr-rule">
            <div className="flex items-center gap-4 mb-5">
              <h2 className="font-display text-[18px] font-semibold text-fastr-primary-dark m-0 mr-auto">
                All decks <span className="font-sans font-normal text-body-sm text-slate-600">{DECKS.length}</span>
              </h2>
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name or country"
                aria-label="Search by name or country" className="field !w-[300px]" />
            </div>
            <table className="w-full bg-white border border-fastr-rule rounded-lg border-separate border-spacing-0 overflow-hidden">
              <thead>
                <tr className="text-left text-caption font-semibold text-slate-800">
                  <th className="px-5 py-3 border-b border-fastr-rule font-semibold">Deck</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[170px]">Country</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[120px]">Language</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[70px]">Days</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[180px]">Last edited</th>
                  <th className="py-3 border-b border-fastr-rule w-[64px]"><span className="sr-only">More actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d, i) => {
                  const b = i < rows.length - 1 ? 'border-b border-fastr-rule' : '';
                  return (
                    <tr key={d.name} className="text-body-sm text-slate-800 hover:bg-fastr-light/50">
                      <td className={`px-5 py-4 ${b}`}>
                        <button type="button" onClick={onOpen} className="text-left font-semibold text-fastr-primary-dark hover:underline focus-ring rounded-sm">{d.name}</button>
                      </td>
                      <td className={`px-4 py-4 ${b}`}>{d.country || <span className="text-slate-500">No country</span>}</td>
                      <td className={`px-4 py-4 ${b}`}>{d.language}</td>
                      <td className={`px-4 py-4 tabular-nums ${b}`}>{d.days}</td>
                      <td className={`px-4 py-4 ${b}`}>{d.edited}</td>
                      <td className={`pr-3 py-4 text-right ${b}`}>
                        <button type="button" aria-label={`More actions: ${d.name}`} className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-800 hover:bg-fastr-light focus-ring">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-body-sm text-slate-600">No deck matches this search.</td></tr>}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}

// ================================================================
// Workspace
// ================================================================
function WorkspaceHeader({ onBack }) {
  const [exportOpen, setExportOpen] = useState(false);
  return (
    <header className="h-[60px] flex-shrink-0 bg-fastr-primary-dark text-white flex items-center gap-4 px-6">
      <button type="button" onClick={onBack} className={`flex items-center gap-1 text-body-sm text-white/90 hover:text-white rounded ${FOCUS}`}>
        <ChevronLeft />Decks
      </button>
      <h1 className="m-0 font-display font-semibold text-[18px] leading-tight truncate min-w-0">FASTR Advanced Refresher Workshop - Kenya</h1>
      <span className="text-body-sm text-white/80 whitespace-nowrap">English · Saved</span>
      <div className="ml-auto flex items-center gap-2">
        <button type="button" className="head-btn">Deck details</button>
        <button type="button" className="head-btn">AI assistant</button>
        <button type="button" className="head-btn">Check deck</button>
        <button type="button" className="head-btn">Lock</button>
        <div className="relative">
          <button type="button" aria-expanded={exportOpen} onClick={() => setExportOpen(o => !o)}
            className="head-btn !border-white bg-white text-fastr-primary-dark hover:!bg-white/90">
            Export <ChevronDown />
          </button>
          {exportOpen && (
            <div role="menu" className="absolute right-0 top-full mt-1 w-52 bg-white border border-fastr-rule rounded-md py-1 z-30 text-fastr-ink shadow-elevated">
              {['PowerPoint', 'PDF'].map(f => (
                <button key={f} role="menuitem" type="button" onClick={() => setExportOpen(false)} className="w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light">{f}</button>
              ))}
              <div role="separator" className="my-1 border-t border-fastr-rule" />
              <button role="menuitem" type="button" onClick={() => setExportOpen(false)} className="w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light">Handouts for this deck</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Outline({ slide, onSlide, onAddContent }) {
  const [open, setOpen] = useState({ 1: true, 2: true });
  return (
    <nav aria-label="Outline" className="h-full bg-white border-r border-fastr-rule overflow-y-auto">
      {DAYS.map(day => (
        <section key={day.day} className="border-b border-fastr-rule">
          <div className="flex items-start">
            <button type="button" aria-expanded={open[day.day]} onClick={() => setOpen(o => ({ ...o, [day.day]: !o[day.day] }))}
              className={`flex-1 min-w-0 flex items-start gap-2 pl-4 pr-2 py-3 text-left hover:bg-fastr-light-warm ${FOCUS}`}>
              <span className="min-w-0 flex-1">
                <span className="block font-display font-semibold text-[17px] text-fastr-primary-dark">Day {day.day}</span>
                <span className="block text-caption text-slate-600">starts {day.start}{open[day.day] ? '' : ` · ${day.sessions.length} sessions`}</span>
              </span>
              <ChevronDown className={`mt-1.5 w-4 h-4 text-slate-500 transition-transform ${open[day.day] ? '' : '-rotate-90'}`} />
            </button>
            <button type="button" onClick={() => onAddContent(day.day)}
              className={`mt-2.5 mr-3 flex-shrink-0 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-md bg-fastr-primary text-white text-caption font-semibold hover:bg-fastr-primary-dark ${FOCUS} focus-visible:ring-offset-1`}>
              <Plus className="w-3.5 h-3.5" />Add content
            </button>
          </div>
          {open[day.day] && (
            <ol className="list-none m-0 p-0 pb-2">
              {day.sessions.map((s, i) => (
                <li key={i} className={`border-l-[3px] ${s.current ? 'bg-fastr-light border-fastr-secondary' : 'border-transparent'}`}>
                  <div className="flex items-stretch">
                    <span className="w-[13px] flex-shrink-0" />
                    <button type="button" className={`flex-1 min-w-0 grid grid-cols-[48px_minmax(0,1fr)_auto] gap-2 items-baseline pr-1 py-2 text-left text-body-sm hover:bg-fastr-light/60 ${FOCUS}`}>
                      <span className="tabular-nums text-slate-600">{s.start}</span>
                      <span className={`truncate ${s.module ? 'font-semibold text-fastr-ink' : 'text-slate-800'}`}>{s.name}</span>
                      <span className="tabular-nums text-caption text-slate-600 whitespace-nowrap">{s.min || ''}</span>
                    </button>
                    <span className="w-9 flex-shrink-0 flex items-center justify-center">
                      {s.min && (
                        <button type="button" aria-label={`More actions: ${s.name}`} className={`w-7 h-7 rounded flex items-center justify-center text-slate-600 hover:bg-white ${FOCUS}`}>
                          <MoreHorizontal />
                        </button>
                      )}
                    </span>
                  </div>
                  {s.current && (
                    <ol className="list-none m-0 pl-[61px] pr-3 pb-2">
                      {SLIDES.map((t, n) => (
                        <li key={n}>
                          <button type="button" onClick={() => onSlide(n)}
                            className={`w-full flex gap-2 px-2 py-1 rounded text-left text-caption ${FOCUS} ${n === slide ? 'bg-fastr-primary-dark text-white font-semibold' : 'text-slate-800 hover:bg-white'}`}>
                            <span className="tabular-nums w-5 text-right flex-shrink-0">{n + 1}</span>
                            <span className="truncate">{t}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
      <div className="px-4 py-4">
        <button type="button" className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-md border border-fastr-primary text-body-sm font-semibold text-fastr-primary-dark hover:bg-fastr-light ${FOCUS}`}>
          <Plus />Add a day
        </button>
      </div>
    </nav>
  );
}

function SlideStage({ slide, onSlide }) {
  const title = SLIDES[slide];
  return (
    <main className="overflow-y-auto px-8 py-6">
      <div className="max-w-[960px] mx-auto">
        <div className="flex items-center gap-3 mb-4 min-h-[36px]">
          <p className="m-0 flex min-w-0 text-body-sm text-slate-800">
            <span className="truncate">Data Quality Assessment</span>
            <span className="whitespace-nowrap tabular-nums">&nbsp;· slide {slide + 1} of {SLIDES.length}</span>
          </p>
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn-secondary" disabled={slide === 0} onClick={() => onSlide(slide - 1)}><ChevronLeft />Previous</button>
            <button type="button" className="btn-secondary" disabled={slide === SLIDES.length - 1} onClick={() => onSlide(slide + 1)}>Next<ChevronRight /></button>
          </div>
        </div>
        <div className="border border-fastr-rule bg-white">
          {slide === 0 ? (
            <div className="aspect-video bg-cover bg-center flex items-center px-[5%]" style={{ backgroundImage: `url(${COVER_BG})` }}>
              <p className="m-0 font-display font-bold text-white text-[clamp(18px,2.6vw,34px)] leading-tight">{title}</p>
            </div>
          ) : (
            <div className="aspect-video flex flex-col px-[5%] py-[3.5%] bg-white">
              <p className="m-0 text-[11px] text-slate-600">Data Quality Assessment</p>
              <p className="m-0 mt-[3%] font-display font-bold text-fastr-primary-dark text-[clamp(16px,2.2vw,30px)] leading-tight">{title}</p>
              <div className="mt-[3%] grid gap-2 w-[70%]">
                {[92, 80, 86, 64].map((w, i) => <span key={i} className="block h-2 bg-fastr-rule" style={{ width: `${w}%` }} />)}
              </div>
              <div className="mt-auto border-t border-fastr-rule pt-1.5 flex text-[10px] text-slate-600">
                <span>FASTR workshop, Kenya, 10 March 2026</span><span className="ml-auto tabular-nums">{slide + 1}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5';

function SessionPanel() {
  const [version, setVersion] = useState('short');
  const [partsOpen, setPartsOpen] = useState(false);
  const [shown, setShown] = useState(() => new Set(PARTS));
  const toggle = p => setShown(prev => { const n = new Set(prev); n.has(p) ? n.delete(p) : n.add(p); return n; });
  return (
    <div className="grid gap-6">
      <div className="flex items-start gap-2">
        <textarea rows={2} defaultValue="Data Quality Assessment" aria-label="Title"
          className="flex-1 min-w-0 block w-full resize-none overflow-hidden px-0 py-0.5 bg-transparent border-0 border-b border-dashed border-fastr-input-border rounded-none font-display font-semibold text-[20px] leading-tight text-fastr-primary-dark hover:border-fastr-secondary focus:outline-none focus:ring-0 focus:border-solid focus:border-fastr-secondary" />
        <button type="button" aria-label="Hide session panel" className={`flex-shrink-0 w-8 h-8 -mr-2 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-fastr-light hover:text-fastr-primary-dark ${FOCUS}`}>
          <PanelRightClose />
        </button>
      </div>

      <div className="-mt-3 flex items-center gap-2">
        <p className="m-0 flex-1 text-body-sm text-slate-800 tabular-nums">09:35 to 10:15</p>
        <input type="number" defaultValue={40} aria-label="Minutes" className="field !w-[64px] !min-h-[36px] text-right tabular-nums" />
        <span className="text-body-sm text-slate-800">min</span>
      </div>

      <div>
        <span className={LABEL}>From the module</span>
        <p className="m-0 text-body-sm font-semibold text-fastr-primary">Data Quality Assessment</p>
      </div>

      <fieldset className="m-0 p-0 border-0">
        <legend className={LABEL}>Version</legend>
        {[['full', 'Full', 22], ['short', 'Short version', 14]].map(([v, label, n]) => (
          <label key={v} className="flex items-center gap-2 py-1.5 text-body-sm text-slate-900 cursor-pointer">
            <input type="radio" name="sp-version" className="accent-fastr-primary w-4 h-4" checked={version === v} onChange={() => setVersion(v)} />
            <span className="flex-1">{label}</span>
            <span className="text-caption text-slate-600 tabular-nums">{n} slides</span>
          </label>
        ))}
      </fieldset>

      <div>
        <button type="button" aria-expanded={partsOpen} onClick={() => setPartsOpen(o => !o)}
          className={`w-full flex items-center gap-2 -mx-1 px-1 min-h-[32px] rounded-sm text-left hover:bg-fastr-light-warm ${FOCUS}`}>
          <span className="flex-1 text-caption font-semibold text-slate-800">Parts shown</span>
          <span className="text-caption text-slate-600 tabular-nums">{shown.size} of {PARTS.length}</span>
          <ChevronDown className={`w-4 h-4 text-slate-600 transition-transform ${partsOpen ? 'rotate-180' : ''}`} />
        </button>
        {partsOpen && (
          <ul className="list-none m-0 mt-1 p-0">
            {PARTS.map(p => (
              <li key={p}>
                <label className="flex items-baseline gap-2 py-1 text-body-sm text-slate-800 cursor-pointer">
                  <input type="checkbox" className="accent-fastr-primary translate-y-[1px]" checked={shown.has(p)} onChange={() => toggle(p)} />
                  <span className="flex-1 min-w-0">{p}</span>
                  <span className="text-caption text-slate-600 tabular-nums">1</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label htmlFor="sp-presenter" className={LABEL}>Presenter</label>
        <input id="sp-presenter" type="text" placeholder="Add a name" className="field" />
      </div>

      <div>
        <span className={LABEL}>Handouts</span>
        <a href="#workspace" className={`flex items-center gap-3 rounded-sm group ${FOCUS}`}>
          <span className="w-11 h-[62px] border border-fastr-rule bg-white flex-shrink-0 px-1 py-1.5" aria-hidden>
            <span className="block h-px bg-fastr-secondary mb-1" />
            {[80, 60, 70, 50].map((w, i) => <span key={i} className="block h-[2px] bg-fastr-rule mb-1" style={{ width: `${w}%` }} />)}
          </span>
          <span className="min-w-0">
            <span className="block text-body-sm font-semibold text-fastr-primary-dark group-hover:underline">Data quality assessment</span>
            <span className="block text-caption text-slate-600">For participants, PDF</span>
          </span>
        </a>
      </div>

      <button type="button" className="justify-self-start -ml-1 px-1 min-h-[32px] rounded-sm text-body-sm font-semibold text-fastr-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-danger/40">
        Remove session
      </button>
    </div>
  );
}

const MOD_BTN = `min-h-[32px] px-3 rounded-md border text-body-sm font-semibold ${FOCUS}`;

function ModuleList({ query }) {
  const q = query.trim().toLowerCase();
  const shown = MODULES.filter(m => m.name.toLowerCase().includes(q));
  if (!shown.length) return <p className="m-0 text-body-sm text-slate-600">No module or topic matches.</p>;
  return (
    <ul className="list-none m-0 p-0 divide-y divide-fastr-rule border-y border-fastr-rule">
      {shown.map(m => (
        <li key={m.name} className="py-3">
          <p className="m-0 text-body-sm font-semibold text-fastr-ink">{m.name}</p>
          <p className="m-0 mt-0.5 text-caption text-slate-600 tabular-nums">{m.full} slides{m.short ? ` · Short version: ${m.short} slides` : ''}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={`${MOD_BTN} border-fastr-primary bg-fastr-primary text-white hover:bg-fastr-primary-dark`}>Add</button>
            {m.short && <button type="button" className={`${MOD_BTN} border-fastr-primary text-fastr-primary-dark bg-white hover:bg-fastr-light`}>Add short version</button>}
            <button type="button" className={`${MOD_BTN} border-transparent text-fastr-primary-dark hover:bg-fastr-light inline-flex items-center gap-1`}>Choose slides<ChevronDown /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function AddContentPanel({ day, onClose }) {
  const [query, setQuery] = useState('');
  return (
    <section className="grid gap-4">
      <div className="flex items-center gap-2">
        <h2 className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">Add to day {day}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className={`ml-auto w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:bg-fastr-light ${FOCUS}`}>
          <X />
        </button>
      </div>
      <input type="search" className="field" placeholder="Search modules and topics" aria-label="Search modules and topics" value={query} onChange={e => setQuery(e.target.value)} />
      <div>
        <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">New slide</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary">Text slide</button>
          <button type="button" className="btn-secondary">Diagram</button>
          <button type="button" className="btn-secondary">Import slides</button>
        </div>
      </div>
      <div>
        <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">Modules</h3>
        <ModuleList query={query} />
      </div>
      <div>
        <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">Breaks and other slides</h3>
        <ul className="list-none m-0 p-0 flex flex-wrap gap-2">
          {['Tea Break', 'Lunch Break', 'Group work', 'Q&A'].map(b => (
            <li key={b}>
              <button type="button" className={`min-h-[32px] px-3 rounded-md border border-fastr-input-border bg-white text-body-sm text-fastr-ink hover:border-fastr-secondary hover:bg-fastr-light ${FOCUS}`}>{b}</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Workspace({ onBack }) {
  const [slide, setSlide] = useState(0);
  const [addingTo, setAddingTo] = useState(null);
  return (
    <div className="h-screen flex flex-col bg-fastr-light-warm">
      <WorkspaceHeader onBack={onBack} />
      <div className="flex-1 min-h-0 grid grid-cols-[340px_minmax(0,1fr)_300px]">
        <Outline slide={slide} onSlide={setSlide} onAddContent={setAddingTo} />
        <SlideStage slide={slide} onSlide={setSlide} />
        <aside className="bg-white border-l border-fastr-rule overflow-y-auto px-6 py-5">
          {addingTo !== null
            ? <AddContentPanel day={addingTo} onClose={() => setAddingTo(null)} />
            : <SessionPanel />}
        </aside>
      </div>
    </div>
  );
}

Object.assign(window, {
  AppHeader, Home, HandoutThumb, DeckCover,
  WorkspaceHeader, Outline, SlideStage, SessionPanel, AddContentPanel, ModuleList, Workspace,
});
