import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils/format'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}

const sizes = { sm: 16, md: 24, lg: 36 }

export default function LoadingSpinner({ size = 'md', text, className }: LoadingSpinnerProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <Loader2
        size={sizes[size]}
        className="animate-spin text-primary-500"
      />
      {text && <p className="text-sm text-slate-500">{text}</p>}
    </div>
  )
}
