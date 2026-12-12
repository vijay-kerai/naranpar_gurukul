# Gurukul Attendance (Naranpar)

Phone-first hostel attendance PWA. Frontend only. Firebase is used **only** for login + database (free). Host the built `dist/` folder anywhere.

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
2. App nickname: `Gurukul Attendance`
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
3. **Rules** tab → paste this → Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

(Same text is in `firestore.rules` in this repo.)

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

### 6. Build static site (when ready to host)
```bash
npm run build
```
Upload the `dist/` folder to any static host (Netlify, Cloudflare Pages, etc.). Not Firebase Hosting.

---

## Excel import columns

Required: `name`, `standard`, `roomNo`, `parentName`, `parentRelation`, `parentPhone`, `village`
