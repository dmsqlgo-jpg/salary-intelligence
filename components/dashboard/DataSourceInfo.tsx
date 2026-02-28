import { ShieldCheck, Database, Calendar, Users } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { SalaryData } from '@/types/salary'
import { formatNumber } from '@/lib/utils/format'

interface DataSourceInfoProps {
  data: SalaryData
}

const confidenceVariant = {
  high:   'success',
  medium: 'warning',
  low:    'error',
} as const

export default function DataSourceInfo({ data }: DataSourceInfoProps) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck size={16} className="text-primary-500" />
        <h3 className="text-sm font-semibold text-slate-700">Data Transparency</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <MetaItem
          icon={<Users size={13} />}
          label="Sample Size"
          value={formatNumber(data.sample_size)}
        />
        <MetaItem
          icon={<Calendar size={13} />}
          label="Reference Year"
          value={String(data.year)}
        />
        <MetaItem
          icon={<Database size={13} />}
          label="PPP Factor"
          value={`${data.country.ppp_factor.toFixed(2)} vs USD`}
        />
        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
            Confidence
          </p>
          <Badge variant={confidenceVariant[data.confidence]}>
            {data.confidence.charAt(0).toUpperCase() + data.confidence.slice(1)}
          </Badge>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100">
        <p className="text-[11px] text-slate-400 leading-relaxed">
          <span className="font-semibold text-slate-500">Sources: </span>
          {data.data_source}
        </p>
        <p className="text-[11px] text-slate-400 mt-1.5">
          Exchange rate: 1 USD = {data.exchange_rate} {data.country.currency_code} ·
          Salaries shown are gross annual compensation before taxes ·
          Data is updated quarterly.
        </p>
      </div>
    </div>
  )
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
        <span className="text-slate-400">{icon}</span>
        {label}
      </p>
      <p className="text-sm font-semibold text-slate-700">{value}</p>
    </div>
  )
}
