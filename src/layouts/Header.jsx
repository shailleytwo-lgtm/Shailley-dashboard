import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Bell,
  Plus,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  Target,
  FolderKanban,
  CheckSquare,
  FileText,
  Calendar as CalendarIcon,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Avatar } from '../components/ui'

const ROUTE_META = {
  '/': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/leads': { title: 'Leads CRM', breadcrumb: 'Pipeline & Enquiries' },
  '/clients': { title: 'Clients', breadcrumb: 'Accounts & Retainers' },
  '/projects': { title: 'Projects', breadcrumb: 'Delivery & Milestones' },
  '/tasks': { title: 'Tasks', breadcrumb: 'Execution Board' },
  '/services': { title: 'Services', breadcrumb: 'Studio Offerings' },
  '/team': { title: 'Team Members', breadcrumb: 'Directory & RBAC' },
  '/finance': { title: 'Finance', breadcrumb: 'Revenue & Profit' },
  '/invoices': { title: 'Invoices', breadcrumb: 'Billing & PDF' },
  '/expenses': { title: 'Expenses', breadcrumb: 'Operating Costs' },
  '/reports': { title: 'Reports & Analytics', breadcrumb: 'Performance' },
  '/calendar': { title: 'Calendar', breadcrumb: 'Deadlines & Follow-ups' },
  '/settings': { title: 'Settings', breadcrumb: 'Studio & Preferences' },
}

export function Header({ onOpenMobileMenu }) {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    theme,
    toggleTheme,
    globalSearch,
    setGlobalSearch,
    dateRange,
    setDateRange,
    notifications,
    markAllNotificationsRead,
    currentUser,
    team,
    setCurrentUserId,
  } = useApp()

  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const baseRoute = '/' + (location.pathname.split('/')[1] || '')
  const meta = ROUTE_META[baseRoute] || { title: 'Shailley Studio', breadcrumb: 'Workspace' }
  const unreadCount = notifications.filter((n) => n.unread).length

  return (
    <header className="no-print sticky top-0 z-30 h-16 px-4 lg:px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md flex items-center justify-between gap-4">
      {/* Left: Mobile Trigger + Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span>Shailley Studio</span>
            <span>/</span>
            <span className="text-amber-400 font-medium truncate">{meta.breadcrumb}</span>
          </div>
          <h1 className="text-base lg:text-lg font-bold text-[var(--text-primary)] truncate leading-tight">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Search, Date Filter, Quick Add, Theme, Notifications, Profile */}
      <div className="flex items-center gap-2.5">
        {/* Global Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] focus-within:border-amber-400/60 w-56 lg:w-64">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search leads, projects..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>

        {/* Date Range Filter */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <CalendarIcon className="w-3.5 h-3.5 text-amber-400" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last quarter</option>
            <option value="all">All time</option>
          </select>
        </div>

        {/* Quick Add */}
        <div className="relative">
          <button
            onClick={() => {
              setShowQuickAdd(!showQuickAdd)
              setShowNotifs(false)
              setShowProfileMenu(false)
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-zinc-950 hover:bg-amber-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Add</span>
          </button>

          {showQuickAdd && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl p-1.5 z-50">
              {[
                { label: 'New Lead', path: '/leads?new=1', icon: Target },
                { label: 'New Project', path: '/projects?new=1', icon: FolderKanban },
                { label: 'New Task', path: '/tasks?new=1', icon: CheckSquare },
                { label: 'Create Invoice', path: '/invoices?new=1', icon: FileText },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      setShowQuickAdd(false)
                      navigate(item.path)
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-amber-400" />
                    {item.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-amber-400 cursor-pointer transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifs(!showNotifs)
              setShowQuickAdd(false)
              setShowProfileMenu(false)
            }}
            className="relative p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Notifications ({unreadCount})
                </span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-1.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-xl text-xs border ${
                      n.unread
                        ? 'bg-amber-400/8 border-amber-400/20'
                        : 'bg-[var(--bg-elevated)] border-transparent'
                    }`}
                  >
                    <p className="font-medium text-[var(--text-primary)]">{n.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{n.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile & Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu)
              setShowQuickAdd(false)
              setShowNotifs(false)
            }}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Avatar name={currentUser?.name} size="sm" />
            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl p-2 z-50">
              <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {currentUser?.name}
                </p>
                <p className="text-[11px] text-amber-400">{currentUser?.role}</p>
              </div>
              <p className="px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                Switch Role View (RBAC)
              </p>
              <div className="max-h-44 overflow-y-auto space-y-0.5">
                {team.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setCurrentUserId(m.id)
                      setShowProfileMenu(false)
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                      m.id === currentUser?.id
                        ? 'bg-amber-400/15 text-amber-400 font-medium'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <span className="truncate">{m.name}</span>
                    <span className="text-[10px] opacity-75 ml-2 shrink-0">{m.role}</span>
                  </button>
                ))}
              </div>
              <div className="border-t border-[var(--border-subtle)] mt-1.5 pt-1.5">
                <button
                  onClick={() => {
                    setShowProfileMenu(false)
                    navigate('/settings')
                  }}
                  className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  Studio Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
