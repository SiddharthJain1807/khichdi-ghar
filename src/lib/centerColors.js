const PALETTE = ['#d97706', '#2563eb', '#16a34a', '#9333ea', '#dc2626', '#0891b2']
export function centerColor(centers, id) {
  const i = centers.findIndex((c) => c.id === id)
  return PALETTE[(i < 0 ? 0 : i) % PALETTE.length]
}
