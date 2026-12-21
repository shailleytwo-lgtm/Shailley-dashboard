import { useState } from 'react'
import { RotateCcw, Sun, Moon, Shield, Save } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Button, InputField, ConfirmDialog } from '../components/ui'

export function SettingsPage() {
  const {
    company,
    updateCompany,
    theme,
    toggleTheme,
    currentUser,
    permissions,
    resetDemoData,
  } = useApp()

  const [form, setForm] = useState(company)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    updateCompany(form)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Studio Settings</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Manage Shailley Studio profile, appearance, RBAC, and data persistence
        </p>
      </div>

      {/* Company Profile */}
      <Card glow className="p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Company Profile & Billing Identity
        </h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Studio Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <InputField
              label="Website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
            <InputField
              label="Contact Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <InputField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <InputField
              label="GSTIN"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            />
            <InputField
              label="Currency"
              value={`${form.currency} (${form.currencySymbol})`}
              disabled
            />
          </div>
          <InputField
            label="Studio Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={!permissions.canEditSettings}>
              <Save className="w-4 h-4" /> Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Theme & Security */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">Theme Mode</h4>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Currently using {theme === 'dark' ? 'Obsidian Dark' : 'Editorial Light'}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            Switch
          </Button>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">Active RBAC Role</h4>
            <p className="text-xs text-amber-400 mt-0.5 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> {currentUser?.role}
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </Button>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset Demo Data"
        message="This will clear your LocalStorage edits and restore the original Shailley Studio demo dataset."
        confirmLabel="Reset Data"
      />
    </div>
  )
}
