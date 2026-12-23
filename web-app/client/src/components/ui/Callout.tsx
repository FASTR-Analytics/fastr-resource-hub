import { HTMLAttributes, ReactNode } from 'react'
import { Info, AlertTriangle, AlertOctagon, CheckCircle2, LucideIcon } from 'lucide-react'

type CalloutTone = 'info' | 'warning' | 'error' | 'success'

interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: CalloutTone
  title?: ReactNode
  icon?: LucideIcon | false
  children?: ReactNode
}

// Mirrors `preview/12_callouts.html`: no box or bar; the tone colours the icon and title only
const toneStyles: Record<CalloutTone, { tint: string; icon: LucideIcon }> = {
  info:    { tint: 'text-sky-800',     icon: Info },
  warning: { tint: 'text-amber-800',   icon: AlertTriangle },
  error:   { tint: 'text-red-700',     icon: AlertOctagon },
  success: { tint: 'text-emerald-800', icon: CheckCircle2 },
}

export function Callout({
  tone = 'info',
  title,
  icon,
  className = '',
  children,
  ...rest
}: CalloutProps) {
  const { tint, icon: DefaultIcon } = toneStyles[tone]
  const Icon = icon === false ? null : icon || DefaultIcon
  return (
    <div
      role="note"
      className={`flex gap-3 text-slate-800 text-body-sm ${className}`}
      {...rest}
    >
      {Icon && <Icon size={18} className={`flex-shrink-0 mt-0.5 ${tint}`} aria-hidden />}
      <div className="flex-1 min-w-0">
        {title && <div className={`font-semibold mb-0.5 ${tint}`}>{title}</div>}
        {children}
      </div>
    </div>
  )
}
