'use client'

import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils/format'

interface SelectOption {
  value: string
  label: string
  sublabel?: string
}

interface SelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  icon?: React.ReactNode
  disabled?: boolean
  className?: string
}

export default function Select({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  icon,
  disabled = false,
  className,
}: SelectProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10">
            {icon}
          </span>
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            'w-full appearance-none bg-white border border-slate-200 rounded-lg py-2.5 pr-9 text-sm text-slate-800 font-medium',
            'focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'hover:border-slate-300 transition-colors',
            icon ? 'pl-9' : 'pl-3'
          )}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>
    </div>
  )
}
