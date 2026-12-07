// Usage: fill .env, edit src/config/seedData.js emails, then run:  npm run seed
// Safe to re-run: it only writes documents that don't exist yet (never overwrites your edits).
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore'
import { ADMINS, CENTERS, PACKAGES, SWEET_ADDON_PRICE } from '../src/config/seedData.js'

const e = process.env
if (!e.VITE_FIREBASE_PROJECT_ID) {
  console.error('❌ .env is missing. Copy .env.example to .env and fill it in.')
  process.exit(1)
}
const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY,
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  appId: e.VITE_FIREBASE_APP_ID
})
const db = getFirestore(app)

async function putIfMissing(path, data) {
  const ref = doc(db, ...path)
  if ((await getDoc(ref)).exists()) return console.log('• exists  ', path.join('/'))
  await setDoc(ref, data)
  console.log('✓ created ', path.join('/'))
}

for (const a of ADMINS) {
  const email = a.email.toLowerCase()
  await putIfMissing(['admins', a.code], { code: a.code, name: a.name, email, active: a.active })
  await putIfMissing(['adminEmails', email], { code: a.code, name: a.name, active: a.active })
}
for (const { id, ...c } of CENTERS) await putIfMissing(['centers', id], c)
for (const { id, ...p } of PACKAGES) await putIfMissing(['packages', id], p)
await putIfMissing(['settings', 'app'], { sweetPrice: SWEET_ADDON_PRICE })

console.log('\n✅ Seed complete.')
process.exit(0)
