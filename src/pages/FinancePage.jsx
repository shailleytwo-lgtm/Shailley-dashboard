import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IndianRupee, TrendingUp, Clock, AlertCircle, Wallet } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useApp } from '../store/AppContext'
import { Card, Button, Badge } from '../components/ui'
import { ChartTooltip } from '../components/charts/ChartTooltip'
import { formatINR, formatDate } from '../utils/formatters'

export function FinancePage() {
  const navigate = useNavigate()
  const { invoices, expenses, monthlyRevenueSeries, clients } = useApp()

  const summary = useMemo(() => {
    const totalCollected = invoices.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0)
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)
    const pending = invoices.reduce((acc, inv) => {
      if (['Sent', 'Partially Paid', 'Overdue'].includes(inv.status)) {
        const sub = inv.items.reduce((s, it) => s + it.qty * it.rate, 0)
        const tot = sub * (1 + (inv.taxPercent || 0) / 100)
        return acc + Math.max(0, tot - (inv.paidAmount || 0))
      }
      return acc
    }, 0)
    const overdueCount = invoices.filter((i) => i.status === 'Overdue').length
    const netProfit = totalCollected - totalExpenses
    return { totalCollected, totalExpenses, pending, overdueCount, netProfit }
  }, [invoices, expenses])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Finance Overview</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Cashflow, profit margins, and billing in INR (₹)
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => navigate('/expenses')}>
            Manage Expenses
          </Button>
          <Button size="sm" onClick={() => navigate('/invoices?new=1')}>
            + Create Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Collected Revenue',
            value: formatINR(summary.totalCollected),
            icon: IndianRupee,
            tone: 'text-amber-400',
          },
          {
            label: 'Pending Receivables',
            value: formatINR(summary.pending),
            icon: Clock,
            tone: 'text-sky-400',
          },
          {
            label: 'Total Expenses',
            value: formatINR(summary.totalExpenses),
            icon: Wallet,
            tone: 'text-rose-400',
          },
          {
            label: 'Overdue Invoices',
            value: summary.overdueCount,
            icon: AlertCircle,
            tone: 'text-orange-400',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.label} glow className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[var(--text-muted)]">{card.label}</p>
                <Icon className={`w-4 h-4 ${card.tone}`} />
              </div>
              <p className="text-2xl font-bold font-display text-[var(--text-primary)] mt-2">
                {card.value}
              </p>
            </Card>
          )
        })}
      </div>

      <Card glow className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Profit & Loss Comparison
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Monthly revenue vs operating expenses</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <TrendingUp className="w-4 h-4" /> Healthy Studio Margin
          </span>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyRevenueSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.12)" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#71717a"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `₹${v / 100000}L`}
              />
              <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
              <Bar dataKey="revenue" name="Revenue" fill="#FACC15" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#52525b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Invoices</h3>
          <button
            onClick={() => navigate('/invoices')}
            className="text-xs text-amber-400 hover:underline cursor-pointer"
          >
            View all invoices
          </button>
        </div>
        <div className="space-y-2.5">
          {invoices.slice(0, 4).map((inv) => {
            const client = clients.find((c) => c.id === inv.clientId)
            return (
              <div
                key={inv.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] text-xs"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {inv.invoiceNumber} — {client?.company}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Due {formatDate(inv.dueDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-amber-400">{formatINR(inv.paidAmount)}</span>
                  <Badge tone={inv.status}>{inv.status}</Badge>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
