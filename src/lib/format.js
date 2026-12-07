import { KITCHEN_MENU_OPTIONS } from '../config/seedData'

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

export const packageLabel = (b) =>
  b.isCustomPackage ? `Custom: ${b.customMenu}` : b.packageName

export function kitchenMenuLabel(plan) {
  if (!plan || !plan.finalMenuId) return null
  if (plan.finalMenuId === 'custom') return plan.customMenuText || 'Custom'
  const opt = KITCHEN_MENU_OPTIONS.find((o) => o.id === plan.finalMenuId)
  return `${opt ? opt.label : plan.finalMenuId}${plan.finalSweet ? ' + Sweet' : ''}`
}
