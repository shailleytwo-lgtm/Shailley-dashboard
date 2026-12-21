import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Target,
  Building2,
  FolderKanban,
  CheckSquare,
  Layers,
  Users,
  Wallet,
  FileText,
  Receipt,
  BarChart3,
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Avatar } from '../components/ui'

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Leads', path: '/leads', icon: Target },
  { label: 'Clients', path: '/clients', icon: Building2 },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Services', path: '/services', icon: Layers },
  { label: 'Team Members', path: '/team', icon: Users },
  { label: 'Finance', path: '/finance', icon: Wallet },
  { label: 'Invoices', path: '/invoices', icon: FileText },
  { label: 'Expenses', path: '/expenses', icon: Receipt },
  { label: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
  { label: 'Calendar', path: '/calendar', icon: Calendar },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { currentUser, company } = useApp()

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-zinc-950 flex items-center justify-center font-display font-extrabold text-base shrink-0 shadow-md shadow-amber-400/20">
              S
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-[var(--text-primary)] truncate">
                  {company.name}
                </p>
                <p className="text-[10px] tracking-wider uppercase text-amber-400 font-semibold">
                  Est. {company.founded}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-400/12 text-amber-400 border border-amber-400/25 shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-transparent'
                  }`
                }
                title={collapsed ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        isActive ? 'text-amber-400' : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400" />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom Profile Card */}
        <div className="p-3 border-t border-[var(--border-subtle)] shrink-0">
          <div
            className={`flex items-center gap-3 p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Avatar name={currentUser?.name} size="sm" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {currentUser?.name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  {currentUser?.role}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
