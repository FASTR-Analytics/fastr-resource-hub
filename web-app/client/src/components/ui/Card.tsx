import { HTMLAttributes, forwardRef } from 'react'

type CardVariant = 'default' | 'flat' | 'inspector'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

const variantClass: Record<CardVariant, string> = {
  // Flat white pane with a 1px rule
  default: 'card-elevated',
  // No shadow/ring — just border. Useful for nested cards.
  flat: 'bg-white rounded-lg border border-fastr-rule',
  // Right-rail inspector / panel — flat top, slim border
  inspector: 'bg-white border border-fastr-rule rounded-lg',
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'default', className = '', children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={`${variantClass[variant]} ${className}`} {...rest}>
      {children}
    </div>
  )
})
