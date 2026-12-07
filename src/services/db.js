// Single data-access layer. UI components should only talk to Firestore through this file.
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, where, orderBy, serverTimestamp
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { kitchenPlanId } from '../lib/dates'

const col = (name) => collection(db, name)
const withId = (snap) => ({ id: snap.id, ...snap.data() })
const listFrom = (snap) => snap.docs.map(withId)

/* ───────────── Admins ─────────────
   admins/{code}          → { code, name, email, active }
   adminEmails/{email}    → { code, name, active }   (login lookup + security rules; kept in sync here) */
export async function getAdminByEmail(email) {
  const snap = await getDoc(doc(db, 'adminEmails', email.toLowerCase()))
  return snap.exists() ? { ...snap.data(), email: email.toLowerCase() } : null
}
export const subscribeAdmins = (cb) =>
  onSnapshot(query(col('admins'), orderBy('code')), (s) => cb(listFrom(s)))

export async function saveAdmin({ code, name, email, active = true }) {
  const c = code.trim().toUpperCase()
  const e = email.trim().toLowerCase()
  await setDoc(doc(db, 'admins', c), { code: c, name: name.trim(), email: e, active })
  await setDoc(doc(db, 'adminEmails', e), { code: c, name: name.trim(), active })
}
export async function setAdminActive(admin, active) {
  await updateDoc(doc(db, 'admins', admin.code), { active })
  await updateDoc(doc(db, 'adminEmails', admin.email), { active })
}

/* ───────────── Centers ─────────────
   centers/{id} → { name, activeDays:[0..6], slotTime, active, sortOrder }
   "Delete" = archive (active:false) so old bookings keep resolving. */
export const subscribeCenters = (cb) =>
  onSnapshot(query(col('centers'), orderBy('sortOrder')), (s) => cb(listFrom(s)))

export async function saveCenter(center) {
  const id = center.id || center.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const { id: _omit, ...data } = center
  await setDoc(doc(db, 'centers', id), { slotTime: '10:00', active: true, sortOrder: 99, ...data }, { merge: true })
  return id
}
export const archiveCenter = (id) => updateDoc(doc(db, 'centers', id), { active: false })

/* ───────────── Packages & settings ─────────────
   packages/{id}      → { name, amount, isCustom, active, sortOrder }
   settings/app       → { sweetPrice } */
export const subscribePackages = (cb) =>
  onSnapshot(query(col('packages'), orderBy('sortOrder')), (s) => cb(listFrom(s)))

export async function savePackage(pkg) {
  const id = pkg.id || pkg.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const { id: _omit, ...data } = pkg
  await setDoc(doc(db, 'packages', id), { isCustom: false, active: true, sortOrder: 99, ...data }, { merge: true })
  return id
}
export const archivePackage = (id) => updateDoc(doc(db, 'packages', id), { active: false })

export const subscribeSettings = (cb) =>
  onSnapshot(doc(db, 'settings', 'app'), (s) => cb(s.exists() ? s.data() : { sweetPrice: 2000 }))
export const saveSettings = (data) => setDoc(doc(db, 'settings', 'app'), data, { merge: true })

/* ───────────── Bookings (one doc per donor contribution) ─────────────
   bookings/{auto} → {
     date:'YYYY-MM-DD', centerId, centerName,
     donorName, mobile (''=none), isAnonymous,
     packageId, packageName, customMenu, packageAmount,   ← SNAPSHOT, never re-read from packages
     sweetIncluded, sweetAmount, totalAmount,             ← SNAPSHOT
     notes, bookedByCode, bookedByName, createdAt, updatedAt } */
export const subscribeBookingsByDate = (date, centerId, cb) => {
  const constraints = [where('date', '==', date)]
  if (centerId && centerId !== 'all') constraints.push(where('centerId', '==', centerId))
  return onSnapshot(query(col('bookings'), ...constraints), (s) => cb(listFrom(s)))
}
export const subscribeBookingsInRange = (fromDate, toDate, cb) =>
  onSnapshot(
    query(col('bookings'), where('date', '>=', fromDate), where('date', '<=', toDate), orderBy('date')),
    (s) => cb(listFrom(s))
  )
export const getBookingsOn = async (date, centerId) =>
  listFrom(await getDocs(query(col('bookings'), where('date', '==', date), where('centerId', '==', centerId))))

export const addBooking = (data) =>
  addDoc(col('bookings'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
export const updateBooking = (id, data) =>
  updateDoc(doc(db, 'bookings', id), { ...data, updatedAt: serverTimestamp() })
export const deleteBooking = (id) => deleteDoc(doc(db, 'bookings', id))

/* ───────────── Daily Kitchen Plan ─────────────
   kitchenPlans/{date}_{centerId} → { date, centerId, finalMenuId, customMenuText, customAmount, updatedByCode, updatedAt }
   Pooled total is computed from bookings at read time (not stored) so it can never go stale. */
export const subscribeKitchenPlan = (date, centerId, cb) =>
  onSnapshot(doc(db, 'kitchenPlans', kitchenPlanId(date, centerId)), (s) => cb(s.exists() ? s.data() : null))

export const saveKitchenPlan = (date, centerId, data, admin) =>
  setDoc(
    doc(db, 'kitchenPlans', kitchenPlanId(date, centerId)),
    { date, centerId, ...data, updatedByCode: admin.code, updatedAt: serverTimestamp() },
    { merge: true }
  )

export const poolTotal = (bookings) => bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)

export async function getBooking(id) {
  const snap = await getDoc(doc(db, 'bookings', id))
  return snap.exists() ? withId(snap) : null
}
