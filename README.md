# Khichdi Ghar

Community food donation & kitchen slot booking. React + Vite + Tailwind v4 + Firebase (Firestore, Google Auth, Hosting) · PWA.

## Phase 1 setup

### 1. Firebase project
1. https://console.firebase.google.com → **Add project**.
2. **Build → Firestore Database → Create database** (production mode, region `asia-south1` Mumbai).
3. **Build → Authentication → Get started → Sign-in method → Google → Enable**. (Used in Phase 2.)
4. **Project settings → Your apps → Web app (</>)** → register → copy the config values.

### 2. Local setup
```bash
npm install
cp .env.example .env            # paste the Firebase config values
cp .firebaserc.example .firebaserc   # set your project id
```

### 3. Seed the data
1. Open `src/config/seedData.js` and put each admin's **real Google email**.
2. In Firebase Console → Firestore → **Rules**, temporarily paste:
   ```
   rules_version = '2';
   service cloud.firestore { match /databases/{d}/documents { match /{document=**} { allow read, write: if true; } } }
   ```
3. `npm run seed`
4. `npm run dev` → you should see the 3 centers, 4 packages and sweet price.
5. **Then deploy the real rules:** `npm i -g firebase-tools && firebase login && firebase deploy --only firestore:rules`
   (After this the app needs Google login, which arrives in Phase 2.)

### 4. Deploy (any time)
```bash
npm run deploy
```
Firebase Hosting auto-authorizes your `*.web.app` domain for Google sign-in.
