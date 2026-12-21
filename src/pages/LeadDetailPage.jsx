import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, Building2, Calendar, Send, UserCheck } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { LEAD_STATUSES } from '../store/demoData'
import { Card, Badge, Button, Avatar, TextareaField } from '../components/ui'
import { formatINR, formatDate, generateId } from '../utils/formatters'

export function LeadDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { leads, team, currentUser, updateItem, addItem, addToast } = useApp()
  const [noteText, setNoteText] = useState('')

  const lead = leads.find((l) => l.id === id)
  if (!lead) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Lead not found.</p>
        <Button className="mt-4" onClick={() => navigate('/leads')}>
          Back to Leads
        </Button>
      </Card>
    )
  }

  const owner = team.find((m) => m.id === lead.assignedTo)

  const handleAddNote = (e) => {
    e.preventDefault()
    if (!noteText.trim()) return
    const nextNotes = [
      {
        id: generateId('nt'),
        date: new Date().toISOString().slice(0, 10),
        author: currentUser?.name || 'Admin',
        text: noteText.trim(),
      },
      ...(lead.notes || []),
    ]
    updateItem('leads', lead.id, { notes: nextNotes }, 'Activity note')
    setNoteText('')
  }

  const handleConvertToClient = () => {
    addItem(
      'clients',
      {
        name: lead.name,
        company: lead.company,
        industry: lead.serviceInterest,
        email: lead.email,
        phone: lead.phone,
        location: 'India',
        website: '',
        status: 'Active',
        joinedAt: new Date().toISOString().slice(0, 10),
        notes: `Converted from ${lead.source} lead.`,
        communications: [],
        documents: [],
      },
      'cl',
      'Client'
    )
    updateItem('leads', lead.id, { status: 'Converted' })
    addToast(`${lead.company} converted to Client!`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate('/leads')}>
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{lead.name}</h2>
              <Badge tone={lead.status}>{lead.status}</Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {lead.company} • Created {formatDate(lead.createdAt)}
            </p>
          </div>
        </div>

        {lead.status !== 'Converted' && (
          <Button onClick={handleConvertToClient}>
            <UserCheck className="w-4 h-4" />
            Convert to Client
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Info */}
        <Card className="p-5 space-y-5">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Estimated Deal Value</p>
            <p className="text-2xl font-bold text-amber-400 font-display mt-1">
              {formatINR(lead.value)}
            </p>
          </div>

          <div className="space-y-3 text-xs pt-4 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>{lead.company}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>{lead.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>{lead.phone || '—'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Follow-up: {formatDate(lead.followUpDate)}</span>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Stage</label>
              <select
                value={lead.status}
                onChange={(e) => updateItem('leads', lead.id, { status: e.target.value }, 'Status')}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Assigned Owner</label>
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[var(--bg-elevated)]">
                <Avatar name={owner?.name} size="sm" />
                <div className="text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">{owner?.name}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{owner?.role}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Right Notes & Activity History */}
        <Card className="lg:col-span-2 p-5 space-y-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Notes & Activity History
          </h3>

          <form onSubmit={handleAddNote} className="space-y-2.5">
            <TextareaField
              placeholder="Log a call summary, proposal update, or next step..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                <Send className="w-3.5 h-3.5" />
                Add Note
              </Button>
            </div>
          </form>

          <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
            {(lead.notes || []).length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No activity logged yet.</p>
            ) : (
              lead.notes.map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                    <span className="font-semibold text-amber-400">{n.author}</span>
                    <span>{formatDate(n.date)}</span>
                  </div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{n.text}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
