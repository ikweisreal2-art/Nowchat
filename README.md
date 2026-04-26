# NowChat 🟢
### Stop asking "when are you free?" — one tap, instant connection.

---

## Project Structure

```
nowchat/
├── index.html
├── vite.config.js
├── package.json
├── .env.example          ← copy to .env and fill in Firebase values
└── src/
    ├── main.jsx           ← app entry point
    ├── App.jsx            ← router (landing / login / signup / app)
    ├── index.css          ← global styles + CSS variables
    ├── firebase.js        ← Firebase init (reads from .env)
    ├── hooks/
    │   ├── useAuth.js     ← signup, login, logout
    │   ├── usePresence.js ← real-time "I'm Free" status (Realtime DB)
    │   └── useData.js     ← useFriends, useCircles, useCallHistory
    └── pages/
        ├── Landing.jsx    ← marketing landing page
        ├── Login.jsx      ← login form
        ├── Signup.jsx     ← signup form
        └── AppShell.jsx   ← full app (Home, Who's Free, Call, Circles, History)
```

---

## Setup in 3 Steps

### Step 1 — Install & run locally
```bash
npm install
cp .env.example .env
npm run dev
# → opens at http://localhost:5173
```

### Step 2 — Create your Firebase project
1. Go to https://console.firebase.google.com
2. Click **Add Project** → name it `nowchat`
3. **Project Settings** → **Add App** → Web (`</>`)
4. Copy the config values into your `.env` file
5. Enable these Firebase services:
   - **Authentication** → Sign-in method → Email/Password ✓
   - **Firestore Database** → Start in test mode
   - **Realtime Database** → Start in test mode

6. Paste these **Firestore security rules**:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
    match /circles/{id} {
      allow read: if request.auth.uid in resource.data.members;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == resource.data.ownerId;
    }
    match /calls/{id} {
      allow read:   if request.auth.uid in resource.data.participants;
      allow create: if request.auth != null;
    }
  }
}
```

7. Paste these **Realtime DB rules**:
```json
{
  "rules": {
    "presence": {
      "$uid": {
        ".read":  "auth != null",
        ".write": "auth.uid === $uid"
      }
    }
  }
}
```

### Step 3 — Deploy to Vercel
```bash
npm run build
npx vercel --prod
```

Set these environment variables in the Vercel dashboard
(Settings → Environment Variables) — same keys as your `.env` file.

---

## What's Built

| Screen | Description |
|--------|-------------|
| `/` | Landing page with waitlist form |
| `/login` | Email + password login |
| `/signup` | Account creation → auto-creates Firestore profile |
| `/app` | Home — big "I'm Free" button with 30-min countdown |
| `/app` → free | Who's Free — live friend list with call buttons |
| `/app` → call | Active call screen with timer |
| `/app` → circles | Manage groups + invite friends |
| `/app` → history | Past calls from Firestore |

## Roadmap (next features to build)
- [ ] Push notifications (Firebase Cloud Messaging)
- [ ] Friend invite links
- [ ] WebRTC peer-to-peer calling (or integrate Daily.co)
- [ ] PWA support (add to home screen)
- [ ] Mood selector on "I'm Free" tap

---

Built with React + Vite + Firebase. Deploy anywhere that supports Node.js.
