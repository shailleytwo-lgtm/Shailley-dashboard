import { Download } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts'
import { useApp } from '../store/AppContext'
import { Card, Button } from '../components/ui'
import { ChartTooltip } from '../components/charts/ChartTooltip'
import { formatINR, exportToCSV } from '../utils/formatters'
import { EXPENSE_CATEGORIES } from '../store/demoData'

export function ReportsPage() {
  const { monthlyRevenueSeries, leads, projects, team, expenses, addToast } = useApp()

  const pnlData = monthlyRevenueSeries.map((m) => ({
    ...m,
    profit: m.revenue - m.expenses,
  }))

  const expenseByCategory = EXPENSE_CATEGORIES.map((cat) => ({
    category: cat.split(' ')[0],
    amount: expenses
      .filter((e) => e.category === cat)
      .reduce((s, e) => s + (Number(e.amount) || 0), 0),
  }))

  const teamPerf = team.map((m) => ({
    name: m.name.split(' ')[0],
    projects: projects.filter((p) => (p.teamIds || []).includes(m.id)).length,
    capacity: m.capacity,
  }))

  const handleExport = () => {
    exportToCSV('shailley_studio_pnl_report', pnlData)
    addToast('Exported P&L report as CSV')
  }

  const conversionRate = leads.length
    ? Math.round((leads.filter((l) => l.status === 'Converted').length / leads.length) * 100)
    : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Reports & Analytics</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Executive P&L, lead conversion ({conversionRate}%), and team utilization
          </p>
        </div>
        <Button size="sm" onClick={handleExport}>
          <Download className="w-4 h-4" />
          Export CSV Report
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card glow className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Profit & Loss Overview
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Monthly net profit trajectory (INR ₹)
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pnlData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                <YAxis
                  stroke="#71717a"
                  fontSize={12}
                  tickFormatter={(v) => `₹${v / 100000}L`}
                />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#FACC15"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Net Profit"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card glow className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Expense Breakdown by Category
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">Operating cost allocation</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
                <XAxis dataKey="category" stroke="#71717a" fontSize={12} />
                <YAxis
                  stroke="#71717a"
                  fontSize={12}
                  tickFormatter={(v) => `₹${v / 1000}K`}
                />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Bar dataKey="amount" name="Spend" fill="#FACC15" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 xl:col-span-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Employee Utilization & Project Load
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Active capacity (%) across studio members
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="capacity" name="Utilization %" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
