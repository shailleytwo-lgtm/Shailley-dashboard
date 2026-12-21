import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Globe, FileText, MessageSquarePlus } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Badge, Button, Avatar, InputField } from '../components/ui'
import { formatINR, formatDate, generateId } from '../utils/formatters'

export function ClientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { clients, projects, invoices, updateItem } = useApp()
  const [commSummary, setCommSummary] = useState('')
  const [commType, setCommType] = useState('Call')

  const client = clients.find((c) => c.id === id)
  if (!client) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Client not found.</p>
        <Button className="mt-4" onClick={() => navigate('/clients')}>
          Back to Clients
        </Button>
      </Card>
    )
  }

  const clientProjects = projects.filter((p) => p.clientId === client.id)
  const clientInvoices = invoices.filter((inv) => inv.clientId === client.id)
  const totalRevenue = clientInvoices.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0)

  const handleLogComm = (e) => {
    e.preventDefault()
    if (!commSummary.trim()) return
    const next = [
      {
        id: generateId('cm'),
        date: new Date().toISOString().slice(0, 10),
        type: commType,
        summary: commSummary.trim(),
      },
      ...(client.communications || []),
    ]
    updateItem('clients', client.id, { communications: next }, 'Communication log')
    setCommSummary('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => navigate('/clients')}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Avatar name={client.company} size="lg" />
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{client.company}</h2>
            <Badge tone={client.status}>{client.status}</Badge>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {client.name} • {client.industry} • Client since {formatDate(client.joinedAt)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Profile Card */}
        <Card className="p-5 space-y-4">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Total Revenue Collected</p>
            <p className="text-2xl font-bold text-amber-400 font-display mt-1">
              {formatINR(totalRevenue)}
            </p>
          </div>
          <div className="space-y-2.5 text-xs pt-4 border-t border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400" /> {client.email}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400" /> {client.phone || '—'}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" /> {client.location || '—'}
            </p>
            {client.website && (
              <p className="flex items-center gap-2 text-amber-400">
                <Globe className="w-4 h-4" /> {client.website}
              </p>
            )}
          </div>
          {client.notes && (
            <div className="pt-4 border-t border-[var(--border-subtle)]">
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-1">Account Notes</p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{client.notes}</p>
            </div>
          )}
          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">Documents</p>
            {(client.documents || []).length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No files uploaded.</p>
            ) : (
              <div className="space-y-2">
                {client.documents.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-elevated)] text-xs"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {d.name}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{d.size}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right: Projects + Payments + Comms */}
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Project History ({clientProjects.length})
            </h3>
            <div className="space-y-2.5">
              {clientProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-amber-400/40 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{p.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {p.category} • Budget {formatINR(p.budget)}
                    </p>
                  </div>
                  <Badge tone={p.status}>{p.status}</Badge>
                </div>
              ))}
              {clientProjects.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">No projects yet.</p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Payment History ({clientInvoices.length})
            </h3>
            <div className="space-y-2.5">
              {clientInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{inv.invoiceNumber}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Issued {formatDate(inv.issueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-amber-400">
                      {formatINR(inv.paidAmount)}
                    </span>
                    <Badge tone={inv.status}>{inv.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Communication History
            </h3>
            <form onSubmit={handleLogComm} className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={commType}
                onChange={(e) => setCommType(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                <option value="Call">Call</option>
                <option value="Email">Email</option>
                <option value="Meeting">Meeting</option>
              </select>
              <InputField
                className="flex-1"
                placeholder="Log a client call, email, or meeting summary..."
                value={commSummary}
                onChange={(e) => setCommSummary(e.target.value)}
              />
              <Button type="submit" size="sm">
                <MessageSquarePlus className="w-3.5 h-3.5" /> Log
              </Button>
            </form>
            <div className="space-y-2.5">
              {(client.communications || []).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
                >
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)] mb-1">
                    <span className="font-semibold text-amber-400">{c.type}</span>
                    <span>{formatDate(c.date)}</span>
                  </div>
                  <p className="text-[var(--text-primary)]">{c.summary}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
