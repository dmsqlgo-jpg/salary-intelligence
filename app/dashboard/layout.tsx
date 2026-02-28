import Sidebar from '@/components/layout/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-[240px] flex-1 flex flex-col min-h-screen">
        {children}
      </main>
    </div>
  )
}
