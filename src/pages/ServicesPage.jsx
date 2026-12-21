import { useState } from 'react'
import { Plus, Layers, Edit2, Trash2, Clock, Users } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Button, ConfirmDialog } from '../components/ui'
import { formatINR } from '../utils/formatters'
import { ServiceFormModal } from '../features/services/ServiceFormModal'

export function ServicesPage() {
  const { services, deleteItem, permissions } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Studio Services</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Core digital product & engineering offerings from Shailley Studio
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4" />
          Add Service
        </Button>
      </div>

      {/* Signature Numbered Cards inspired by the user's reference image */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {services.map((srv, idx) => (
          <Card
            key={srv.id}
            glow
            className="p-6 flex flex-col justify-between hover:border-amber-400/45 transition-all group"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <div className="p-2.5 rounded-xl bg-amber-400/12 border border-amber-400/25 text-amber-400">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
                <span className="font-display text-3xl font-bold text-[var(--text-muted)]/40 group-hover:text-amber-400/50 transition-colors">
                  {srv.code || String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <h3 className="text-lg font-bold text-[var(--text-primary)] mt-5">{srv.name}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-2">
                {srv.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Starting Investment</span>
                <span className="text-base font-bold text-amber-400 font-display">
                  {formatINR(srv.basePrice)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {srv.deliveryWeeks} weeks avg.
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  {srv.activeClients} active clients
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditing(srv)
                      setModalOpen(true)
                    }}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {permissions.canDeleteRecords && (
                    <button
                      onClick={() => setDeleteTarget(srv)}
                      className="p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ServiceFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('services', deleteTarget.id, 'Service')}
        title="Delete Service"
        message={`Remove "${deleteTarget?.name}" from studio services?`}
      />
    </div>
  )
}
