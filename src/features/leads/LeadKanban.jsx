import { useNavigate } from 'react-router-dom'
import { Calendar, ArrowRight } from 'lucide-react'
import { LEAD_STATUSES } from '../../store/demoData'
import { formatINR, formatShortDate } from '../../utils/formatters'
import { Avatar, Badge } from '../../components/ui'
import { useApp } from '../../store/AppContext'

export function LeadKanban({ leads, onStatusChange }) {
  const navigate = useNavigate()
  const { team } = useApp()

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {LEAD_STATUSES.map((status) => {
        const colLeads = leads.filter((l) => l.status === status)
        const totalVal = colLeads.reduce((s, l) => s + (Number(l.value) || 0), 0)

        return (
          <div
            key={status}
            className="w-72 shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col max-h-[680px]"
          >
            <div className="flex items-center justify-between px-1 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Badge tone={status}>{status}</Badge>
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {colLeads.length}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {formatINR(totalVal, true)}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 mt-3 pr-1">
              {colLeads.map((lead) => {
                const assignee = team.find((m) => m.id === lead.assignedTo)
                return (
                  <div
                    key={lead.id}
                    className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-amber-400/40 transition-all space-y-2.5"
                  >
                    <div
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className="cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {lead.company}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{lead.name}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-400">{formatINR(lead.value)}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">{lead.source}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Calendar className="w-3 h-3" />
                        {formatShortDate(lead.followUpDate)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {assignee && <Avatar name={assignee.name} size="sm" />}
                        <select
                          value={lead.status}
                          onChange={(e) => onStatusChange(lead.id, e.target.value)}
                          className="text-[11px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-1.5 py-0.5 text-[var(--text-secondary)] cursor-pointer"
                          title="Move stage"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => navigate(`/leads/${lead.id}`)}
                          className="p-1 text-[var(--text-muted)] hover:text-amber-400 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {colLeads.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-8">No leads</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
