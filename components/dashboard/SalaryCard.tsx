import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react'
import { formatUSD } from '@/lib/utils/format'
import { cn } from '@/lib/utils/format'

interface SalaryCardProps {
  label: string
  usd: number
  localAmount: number
  localSymbol: string
  localCode: string
  pppAdjusted?: number
  showPPP?: boolean
  variant?: 'primary' | 'default'
  change?: number   // YoY % change
  tooltip?: string
}

export default function SalaryCard({
  label,
  usd,
  localAmount,
  localSymbol,
  localCode,
  pppAdjusted,
  showPPP = false,
  variant = 'default',
  change,
  tooltip,
}: SalaryCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl border p-5 flex flex-col gap-2',
        variant === 'primary'
          ? 'bg-primary-600 border-primary-500 text-white shadow-card-lg'
          : 'bg-white border-slate-200 shadow-card'
      )}
    >
      {/* Label */}
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'text-xs font-semibold uppercase tracking-wide',
            variant === 'primary' ? 'text-primary-200' : 'text-slate-500'
          )}
        >
          {label}
        </span>
        {tooltip && (
          <div className="group relative">
            <Info
              size={13}
              className={cn(
                'cursor-help',
                variant === 'primary' ? 'text-primary-300' : 'text-slate-400'
              )}
            />
            <div className="absolute right-0 bottom-full mb-2 w-52 text-xs text-white bg-slate-800 rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {tooltip}
            </div>
          </div>
        )}
      </div>

      {/* Primary value */}
      <div className="flex items-end gap-2">
        <span
          className={cn(
            'text-2xl font-bold tabular-nums leading-none',
            variant === 'primary' ? 'text-white' : 'text-slate-900'
          )}
        >
          {formatUSD(usd)}
        </span>
        {change !== undefined && (
          <span
            className={cn(
              'flex items-center gap-0.5 text-xs font-medium mb-0.5',
              change > 0
                ? variant === 'primary' ? 'text-emerald-300' : 'text-emerald-600'
                : change < 0
                ? variant === 'primary' ? 'text-red-300' : 'text-red-500'
                : variant === 'primary' ? 'text-primary-300' : 'text-slate-400'
            )}
          >
            {change > 0 ? <TrendingUp size={12} /> : change < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>

      {/* Local currency */}
      <p
        className={cn(
          'text-sm font-medium',
          variant === 'primary' ? 'text-primary-200' : 'text-slate-500'
        )}
      >
        {localSymbol}
        {localAmount.toLocaleString('en-US')} {localCode}
      </p>

      {/* PPP adjusted */}
      {showPPP && pppAdjusted !== undefined && (
        <div
          className={cn(
            'mt-1 pt-2 border-t text-xs',
            variant === 'primary'
              ? 'border-primary-500 text-primary-200'
              : 'border-slate-100 text-slate-400'
          )}
        >
          <span className="font-medium">PPP-adjusted:</span>{' '}
          <span className="font-semibold">{formatUSD(pppAdjusted)}</span>
        </div>
      )}
    </div>
  )
}
