import { X, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { getInitials } from '../../utils/formatters'

export function Card({ children, className = '', glow = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors ${
        glow ? 'studio-card-glow' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-amber-400 text-zinc-950 hover:bg-amber-300 font-semibold shadow-sm shadow-amber-400/10',
    secondary:
      'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]',
    danger:
      'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm rounded-xl gap-2',
    lg: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  }

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

const BADGE_STYLES = {
  // Statuses & Priorities
  New: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
  Contacted: 'bg-indigo-500/12 text-indigo-400 border-indigo-500/25',
  Qualified: 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  'Proposal Sent': 'bg-purple-500/12 text-purple-400 border-purple-500/25',
  Negotiation: 'bg-orange-500/12 text-orange-400 border-orange-500/25',
  Converted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Lost: 'bg-rose-500/12 text-rose-400 border-rose-500/25',

  Planning: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
  'In Progress': 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  Review: 'bg-purple-500/12 text-purple-400 border-purple-500/25',
  'On Hold': 'bg-orange-500/12 text-orange-400 border-orange-500/25',
  Completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',

  Todo: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
  Done: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',

  Low: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
  Medium: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
  High: 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  Urgent: 'bg-rose-500/15 text-rose-400 border-rose-500/30',

  Draft: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
  Sent: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
  Paid: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Partially Paid': 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  Overdue: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  Cancelled: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
}

export function Badge({ children, tone, className = '' }) {
  const style =
    BADGE_STYLES[tone || children] ||
    'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {children}
    </span>
  )
}

export function Avatar({ name, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
    xl: 'w-14 h-14 text-base',
  }
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30 font-semibold shrink-0 ${sizes[size]} ${className}`}
      title={name}
    >
      {getInitials(name)}
    </div>
  )
}

export function InputField({ label, error, className = '', ...props }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <input
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-400/70 transition-colors"
        {...props}
      />
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  )
}

export function SelectField({ label, error, options = [], className = '', ...props }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <select
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-400/70 transition-colors"
        {...props}
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value
          const text = typeof opt === 'string' ? opt : opt.label
          return (
            <option key={val} value={val}>
              {text}
            </option>
          )
        })}
      </select>
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  )
}

export function TextareaField({ label, error, className = '', rows = 3, ...props }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-400/70 transition-colors resize-none"
        {...props}
      />
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, size = 'lg' }) {
  if (!open) return null
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div
        className={`w-full ${sizes[size]} rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{message}</p>
      </div>
      <div className="flex justify-end gap-2.5 mt-6">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

export function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl text-sm text-[var(--text-primary)]"
        >
          {t.type === 'info' ? (
            <Info className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => onRemove(t.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
      <p className="text-xs text-[var(--text-muted)] max-w-xs mt-1.5">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
