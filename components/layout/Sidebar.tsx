'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Globe2,
  GitCompare,
  TrendingUp,
  BookOpen,
  Settings,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils/format'

const nav = [
  {
    label: 'Main',
    items: [
      { href: '/dashboard', icon: BarChart3,   label: 'Dashboard'          },
      { href: '/compare',   icon: GitCompare,  label: 'Country Comparison' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { href: '/trends',  icon: TrendingUp, label: 'Salary Trends'   },
      { href: '/regions', icon: Globe2,     label: 'Regional Overview' },
    ],
  },
  {
    label: 'Resources',
    items: [
      { href: '/methodology', icon: BookOpen,  label: 'Methodology'  },
      { href: '/settings',    icon: Settings,  label: 'Settings'     },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed top-0 left-0 h-screen w-[240px] bg-white border-r border-slate-200 flex flex-col z-30">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-200 flex-shrink-0">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <BarChart3 className="w-4.5 h-4.5 text-white" size={18} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900 leading-none">SalaryIQ</p>
          <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Compensation Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {nav.map((section) => (
          <div key={section.label} className="mb-6">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-2 mb-1.5">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
                        active
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )}
                    >
                      <item.icon
                        size={16}
                        className={cn(
                          'flex-shrink-0',
                          active ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'
                        )}
                      />
                      {item.label}
                      {active && (
                        <ChevronRight size={14} className="ml-auto text-primary-400" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-semibold text-primary-700">
            HR
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-800 truncate">HR Manager</p>
            <p className="text-[11px] text-slate-400 truncate">hr@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
