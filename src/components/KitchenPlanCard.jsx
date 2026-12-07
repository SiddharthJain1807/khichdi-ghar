import { useEffect, useState } from 'react'
import { ChefHat, Pencil } from 'lucide-react'
import { subscribeKitchenPlan, saveKitchenPlan } from '../services/db'
import { KITCHEN_MENU_OPTIONS } from '../config/seedData'
import { formatINR, kitchenMenuLabel } from '../lib/format'

const EMPTY = { finalMenuId: 'khichdi-kela', finalSweet: false, customMenuText: '', customAmount: '' }

export default function KitchenPlanCard({ date, center, pooled, admin }) {
  const [plan, setPlan] = useState(undefined)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    setPlan(undefined)
    setEditing(false)
    return subscribeKitchenPlan(date, center.id, setPlan)
  }, [date, center.id])

  const startEdit = () => {
    setForm(
      plan
        ? {
            finalMenuId: plan.finalMenuId || 'khichdi-kela',
            finalSweet: !!plan.finalSweet,
            customMenuText: plan.customMenuText || '',
            customAmount: plan.customAmount ? String(plan.customAmount) : ''
          }
        : EMPTY
    )
    setErr('')
    setEditing(true)
  }

  const save = async () => {
    const isCustom = form.finalMenuId === 'custom'
    if (isCustom && !form.customMenuText.trim()) return setErr('Enter the custom menu text.')
    setSaving(true)
    try {
      await saveKitchenPlan(
        date,
        center.id,
        {
          finalMenuId: form.finalMenuId,
          finalSweet: isCustom ? false : form.finalSweet,
          customMenuText: isCustom ? form.customMenuText.trim() : '',
          customAmount: isCustom ? Number(form.customAmount) || 0 : 0
        },
        admin
      )
      setEditing(false)
    } catch {
      setErr('Could not save. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  const label = kitchenMenuLabel(plan)

  return (
    <div className="rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
      <div className="flex items-center gap-2 text-amber-900">
        <ChefHat className="size-5" />
        <h4 className="font-bold">Daily Kitchen Plan</h4>
      </div>

      <div className="mt-2 flex items-baseline justify-between">
        <span className="text-sm text-gray-600">Total pooled amount</span>
        <span className="text-xl font-bold text-gray-900">{formatINR(pooled)}</span>
      </div>

      {!editing ? (
        <div className="mt-2 space-y-2">
          <div>
            <p className="text-sm text-gray-600">Final kitchen menu to serve</p>
            <p className={`font-semibold ${label ? 'text-gray-900' : 'text-gray-400'}`}>
              {label || 'Not set yet'}
              {plan?.finalMenuId === 'custom' && plan.customAmount > 0 && (
                <span className="ml-1 font-normal text-gray-600">({formatINR(plan.customAmount)})</span>
              )}
            </p>
            {plan?.updatedByCode && <p className="text-xs text-gray-500">Last set by {plan.updatedByCode}</p>}
          </div>
          <button onClick={startEdit} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white text-sm font-semibold text-amber-900 ring-1 ring-amber-300 active:bg-amber-100">
            <Pencil className="size-4" /> {label ? 'Change menu' : 'Set final menu'}
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Final menu
            <select
              value={form.finalMenuId}
              onChange={(e) => setForm({ ...form, finalMenuId: e.target.value })}
              className="mt-1 h-12 w-full rounded-lg border border-gray-300 bg-white px-3 text-base"
            >
              {KITCHEN_MENU_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>

          {form.finalMenuId === 'custom' ? (
            <>
              <input
                value={form.customMenuText}
                onChange={(e) => setForm({ ...form, customMenuText: e.target.value })}
                placeholder="Custom menu (e.g. Puri + Shaak + Sweet)"
                className="h-12 w-full rounded-lg border border-gray-300 bg-white px-3 text-base"
              />
              <input
                value={form.customAmount}
                onChange={(e) => setForm({ ...form, customAmount: e.target.value.replace(/\D/g, '') })}
                inputMode="numeric"
                placeholder="Custom price ₹ (optional)"
                className="h-12 w-full rounded-lg border border-gray-300 bg-white px-3 text-base"
              />
            </>
          ) : (
            <label className="flex h-12 items-center gap-3 rounded-lg bg-white px-3 ring-1 ring-gray-300">
              <input
                type="checkbox"
                checked={form.finalSweet}
                onChange={(e) => setForm({ ...form, finalSweet: e.target.checked })}
                className="size-5 accent-amber-600"
              />
              <span className="text-base">Include Sweet</span>
            </label>
          )}

          {err && <p className="text-sm font-medium text-red-700">{err}</p>}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setEditing(false)} className="h-12 rounded-lg border border-gray-300 bg-white font-semibold text-gray-700">Cancel</button>
            <button onClick={save} disabled={saving} className="h-12 rounded-lg bg-brand-600 font-semibold text-white active:bg-brand-700 disabled:opacity-60">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
