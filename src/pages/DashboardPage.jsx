import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Target,
  Sparkles,
  Building2,
  FolderKanban,
  CheckCircle2,
  IndianRupee,
  Clock,
  Receipt,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  CalendarClock,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useApp } from '../store/AppContext'
import { Card, Badge, Button } from '../components/ui'
import { ChartTooltip } from '../components/charts/ChartTooltip'
import { formatINR, formatShortDate } from '../utils/formatters'
import { LEAD_STATUSES, LEAD_SOURCES, PROJECT_STATUSES } from '../store/demoData'

const PIE_COLORS = ['#71717a', '#FACC15', '#a855f7', '#fb923c', '#22c55e']

export function DashboardPage() {
  const navigate = useNavigate()
  const { leads, clients, projects, invoices, expenses, monthlyRevenueSeries, tasks } = useApp()

  const metrics = useMemo(() => {
    const newLeads = leads.filter((l) => l.status === 'New').length
    const activeProjects = projects.filter((p) =>
      ['Planning', 'In Progress', 'Review'].includes(p.status)
    ).length
    const completedProjects = projects.filter((p) => p.status === 'Completed').length

    const monthlyRev = monthlyRevenueSeries[monthlyRevenueSeries.length - 1]?.revenue || 0
    const pendingPayments = invoices.reduce((acc, inv) => {
      if (['Sent', 'Partially Paid', 'Overdue'].includes(inv.status)) {
        const subtotal = inv.items.reduce((s, it) => s + it.qty * it.rate, 0)
        const total = subtotal * (1 + (inv.taxPercent || 0) / 100)
        return acc + Math.max(0, total - (inv.paidAmount || 0))
      }
      return acc
    }, 0)

    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)

    return [
      {
        label: 'Total Leads',
        value: leads.length,
        growth: '+18.4%',
        positive: true,
        icon: Target,
        to: '/leads',
      },
      {
        label: 'New Leads',
        value: newLeads,
        growth: '+12.0%',
        positive: true,
        icon: Sparkles,
        to: '/leads',
      },
      {
        label: 'Total Clients',
        value: clients.length,
        growth: '+9.5%',
        positive: true,
        icon: Building2,
        to: '/clients',
      },
      {
        label: 'Active Projects',
        value: activeProjects,
        growth: '+14.2%',
        positive: true,
        icon: FolderKanban,
        to: '/projects',
      },
      {
        label: 'Completed Projects',
        value: completedProjects,
        growth: '+22.0%',
        positive: true,
        icon: CheckCircle2,
        to: '/projects',
      },
      {
        label: 'Monthly Revenue',
        value: formatINR(monthlyRev, true),
        growth: '+19.5%',
        positive: true,
        icon: IndianRupee,
        to: '/finance',
      },
      {
        label: 'Pending Payments',
        value: formatINR(pendingPayments, true),
        growth: '-6.2%',
        positive: false,
        icon: Clock,
        to: '/invoices',
      },
      {
        label: 'Total Expenses',
        value: formatINR(totalExpenses, true),
        growth: '+4.8%',
        positive: false,
        icon: Receipt,
        to: '/expenses',
      },
    ]
  }, [leads, clients, projects, invoices, expenses, monthlyRevenueSeries])

  const funnelData = useMemo(() => {
    const stages = LEAD_STATUSES.filter((s) => s !== 'Lost')
    const total = Math.max(1, leads.length)
    return stages.map((stage) => {
      const count = leads.filter((l) => l.status === stage).length
      const value = leads
        .filter((l) => l.status === stage)
        .reduce((s, l) => s + (Number(l.value) || 0), 0)
      return {
        stage,
        count,
        value,
        pct: Math.round((count / total) * 100),
      }
    })
  }, [leads])

  const projectDistribution = useMemo(
    () =>
      PROJECT_STATUSES.map((status) => ({
        name: status,
        value: projects.filter((p) => p.status === status).length,
      })).filter((d) => d.value > 0),
    [projects]
  )

  const sourceAnalytics = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...LEAD_SOURCES.map((src) => leads.filter((l) => l.source === src).length)
    )
    return LEAD_SOURCES.map((src) => {
      const count = leads.filter((l) => l.source === src).length
      return { source: src, count, width: Math.round((count / maxCount) * 100) }
    }).sort((a, b) => b.count - a.count)
  }, [leads])

  const upcomingDeadlines = useMemo(() => {
    const projDeadlines = projects
      .filter((p) => p.status !== 'Completed')
      .map((p) => ({
        id: p.id,
        title: p.name,
        date: p.deadline,
        kind: 'Project',
        status: p.status,
      }))
    const taskDeadlines = tasks
      .filter((t) => t.status !== 'Done')
      .slice(0, 3)
      .map((t) => ({
        id: t.id,
        title: t.title,
        date: t.dueDate,
        kind: 'Task',
        status: t.priority,
      }))
    return [...projDeadlines, ...taskDeadlines]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5)
  }, [projects, tasks])

  const recentActivities = useMemo(() => {
    return projects
      .flatMap((p) =>
        (p.activity || []).map((a) => ({
          ...a,
          projectName: p.name,
        }))
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
  }, [projects])

  return (
    <div className="space-y-6">
      {/* Top Studio Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            Shailley Studio • Command Center
          </p>
          <h2 className="text-xl lg:text-2xl font-bold text-[var(--text-primary)] mt-0.5">
            Agency Performance & Pipeline
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => navigate('/reports')}>
            View Reports
          </Button>
          <Button size="sm" onClick={() => navigate('/projects?new=1')}>
            + New Project
          </Button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <Card
              key={m.label}
              glow
              onClick={() => navigate(m.to)}
              className="p-5 cursor-pointer hover:border-amber-400/40 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="p-2.5 rounded-xl bg-amber-400/12 border border-amber-400/20 text-amber-400">
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    m.positive
                      ? 'bg-emerald-500/12 text-emerald-400'
                      : 'bg-rose-500/12 text-rose-400'
                  }`}
                >
                  {m.positive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {m.growth}
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-xs text-[var(--text-muted)] font-medium">{m.label}</p>
                  <p className="text-2xl font-bold font-display text-[var(--text-primary)] mt-1">
                    {m.value}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-400 transition-colors" />
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-2">vs. previous month</p>
            </Card>
          )
        })}
      </div>

      {/* Revenue Overview + Project Status Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card glow className="xl:col-span-2 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Revenue vs. Expenses Overview
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                6-month cashflow trajectory (INR ₹)
              </p>
            </div>
            <Badge tone="Paid">Net Margin 43.9%</Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenueSeries}>
                <defs>
                  <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FACC15" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#FACC15" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#71717a"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v / 100000}L`}
                />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#FACC15"
                  strokeWidth={2.5}
                  fill="url(#goldFill)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#71717a"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card glow className="p-5 flex flex-col">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Project Status Distribution
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {projects.length} total studio engagements
            </p>
          </div>
          <div className="h-52 my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {projectDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {projectDistribution.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Funnel + Monthly Sales + Lead Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Leads Conversion Funnel */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Leads Conversion Funnel
            </h3>
            <button
              onClick={() => navigate('/leads')}
              className="text-xs text-amber-400 hover:underline cursor-pointer"
            >
              Open CRM
            </button>
          </div>
          <div className="space-y-3">
            {funnelData.map((stage) => (
              <div key={stage.stage} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] font-medium">{stage.stage}</span>
                  <span className="text-[var(--text-primary)] font-semibold">
                    {stage.count} • {formatINR(stage.value, true)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${Math.max(10, stage.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Monthly Sales Performance */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Monthly Sales & Leads
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Closed deals & inbound enquiries
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="leads" name="Leads" fill="#FACC15" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Lead Source Analytics */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Lead Source Analytics
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Attribution across acquisition channels
          </p>
          <div className="space-y-3">
            {sourceAnalytics.map((s) => (
              <div key={s.source} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">{s.source}</span>
                  <span className="font-semibold text-[var(--text-primary)]">{s.count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${Math.max(8, s.width)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Recent Activities, Upcoming Deadlines, Recent Client Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
            Recent Activities
          </h3>
          <div className="space-y-3.5">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{act.text}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {act.projectName} • {formatShortDate(act.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
            Upcoming Deadlines
          </h3>
          <div className="space-y-3">
            {upcomingDeadlines.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CalendarClock className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {item.kind} • Due {formatShortDate(item.date)}
                    </p>
                  </div>
                </div>
                <Badge tone={item.status}>{item.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Client Enquiries
            </h3>
            <button
              onClick={() => navigate('/leads')}
              className="text-xs text-amber-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="space-y-3">
            {leads.slice(0, 4).map((lead) => (
              <div
                key={lead.id}
                onClick={() => navigate(`/leads/${lead.id}`)}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-amber-400/40 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {lead.name} — {lead.company}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {lead.serviceInterest} • {formatINR(lead.value)}
                  </p>
                </div>
                <Badge tone={lead.status}>{lead.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
