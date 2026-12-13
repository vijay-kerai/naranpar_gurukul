# SGAN Attendance

Phone-first hostel attendance PWA. Frontend only. Firebase is used **only** for login + database (free). Host the built `dist/` folder on Vercel (or any static host).

## What you need from Firebase (only this)

Turn on **2 products**:

| Product | Why |
|---------|-----|
| **Authentication** (Email/Password) | Staff login |
| **Cloud Firestore** | Store students + daily attendance |

Do **not** enable Hosting, Storage, Functions, Analytics, Messaging, etc.

### Values to copy into `.env`

From Firebase you get one **Web app config** object. Put these 6 keys in `.env`:

| Env key | From Firebase config | Why |
|---------|----------------------|-----|
| `VITE_FIREBASE_API_KEY` | `apiKey` | Identifies your Firebase project to the SDK |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` | Used by Auth login |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` | Project name / Firestore link |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` | Part of standard web config (we don’t use Storage files) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` | Part of standard web config (we don’t use push) |
| `VITE_FIREBASE_APP_ID` | `appId` | Identifies this web app |

Firebase always shows all 6 — copy all of them. You are not turning on Storage or Messaging; those two fields are just required by the normal config object.

---

## Steps (do in order)

### 1. Create project
1. Open [Firebase Console](https://console.firebase.google.com/)
2. **Add project** → name it (e.g. `gurukul-attendance`) → continue
3. You can turn **Google Analytics off** → Create project

### 2. Register a Web app
1. Project Overview → **Web** (`</>`)
2. App nickname: `SGAN Attendance`
3. **Do not** check Firebase Hosting
4. Register app
5. Copy the `firebaseConfig` values into `.env` (see below)

### 3. Enable Authentication
1. Build → **Authentication** → Get started
2. **Sign-in method** → **Email/Password** → Enable → Save
3. **Users** → **Add user**
   - Email + password for staff (this is the login for the app)

### 4. Create Firestore
1. Build → **Firestore Database** → Create database
2. Start in **production mode** → choose a region (e.g. `asia-south1`) → Enable
3. **Rules** tab → paste the contents of `firestore.rules` from this repo → **Publish**

Scoped rules (students + attendance only; any signed-in staff can read/write):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /students/{studentId} {
      allow read, write: if request.auth != null;
    }
    match /attendance/{dayId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Important:** Firestore rules are **not** deployed with the Vercel/static frontend. Always publish them in the Firebase Console when they change.

### 5. Put config in the app
```bash
cp .env.example .env
```
Paste the 6 values from step 2 into `.env`, then:

```bash
npm install
npm run dev
```

Sign in with the staff email/password from step 3.

### 6. Deploy on Vercel
1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com/) (framework: Vite; output: `dist`)
3. **Project → Settings → Environment Variables** — add all 6 `VITE_FIREBASE_*` keys for Production (and Preview if you want)
4. Redeploy after saving env vars
5. Firebase Auth → **Settings → Authorized domains** → add your Vercel hostname (e.g. `your-app.vercel.app`)
6. Confirm SPA routing: repo includes `vercel.json` rewrite to `index.html`

Local production build check:
```bash
npm run build
npm run preview
```

### 7. Smoke test after deploy
- Sign in / sign out (mobile bottom **Out** button and desktop sidebar)
- Take attendance for today, save, reopen day
- Add/edit student with photo + valid 10-digit phone
- Excel import: duplicate phone should be blocked in preview
- Report: date range, search, open student, Excel, WhatsApp (opens parent chat when phone is valid)
- Install PWA on phone; confirm offline banner when airplane mode is on

---

## Excel import columns

Required: `name`, `parentPhone`, `village`

Also supported: `standard`, `roomNo`, `rollNo`, `parentName`, `parentRelation`, `parentPhoneAlt`, `parentOccupation`, `taluka`, `district`, `state`, `pincode`, `addressNote`

- Phone must be a valid 10-digit Indian mobile (`6–9…`); `+91` / leading `0` accepted and normalized
- Rows with a phone already on the roster (or duplicated in the file) are **blocked** from import
- Photos are not imported/exported via Excel
