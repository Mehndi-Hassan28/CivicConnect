# CivicConnect

> A modern civic engagement platform that empowers residents to **report**, **track**, and **resolve** local infrastructure issues — backed by Firebase and built with React + Vite.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📋 Report Issues | Guided form with AI-powered category auto-detection |
| 📍 Geo-tagging | Capture GPS coordinates + reverse geocode with Nominatim |
| 🗺️ Live Map | Real-time Leaflet map with color-coded status markers |
| 📊 Dashboard | Recharts analytics — Pie, Bar, Line charts with live Firestore data |
| 🔔 Notifications | In-app real-time notifications on status changes |
| 🛡️ Error Boundaries | Page-level React error boundaries with reload recovery |
| 📶 Offline Detection | Banner alert when the user loses internet connectivity |
| ♿ Accessibility | Skip-to-content link, ARIA roles, `focus-visible` rings, reduced-motion support |
| 🚀 Lazy Loading | All routes are lazy-loaded via `React.lazy` + `Suspense` |
| 🔐 Auth | Firebase Authentication (Email / Password) |
| 🧑‍💼 Admin Panel | Role-based admin dashboard to manage and update issue statuses |

---

## 🗂️ Project Structure

```
src/
├── admin/          # Admin-only pages and components
├── components/     # Shared UI components (Layout, Navbar, ErrorBoundary)
├── constants/      # App-wide constants
├── context/        # React context providers (Auth, Toast)
├── hooks/          # Custom React hooks
├── pages/          # Route-level page components
├── routes/         # AppRoutes with lazy loading
├── services/       # Firebase, auth, and Firestore service functions
└── utils/          # Utility helpers (categoryDetector, etc.)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A **Firebase** project (free Spark plan works)

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/civicconnect.git
cd civicconnect/CivicConnect
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com) and **Create a new project**.
2. In **Build → Authentication**, enable **Email/Password** sign-in.
3. In **Build → Firestore Database**, create a database in **production mode**.
4. In **Project Settings → General → Your apps**, add a **Web app** and copy the config object.

#### Firestore Security Rules

In **Firestore → Rules**, paste the following:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Issues collection
    match /issues/{issueId} {
      // Authenticated users can read any issue (needed for Live Map)
      allow read: if request.auth != null;

      // A user can only create an issue for themselves
      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid;

      // Only the issue owner OR an admin can update/delete
      allow update, delete: if request.auth != null
                            && (resource.data.userId == request.auth.uid
                                || request.auth.token.admin == true);
    }

    // Notifications collection
    match /notifications/{notifId} {
      // Users can only read their own notifications
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;

      // Only backend / admin writes notifications
      allow write: if request.auth != null
                   && request.auth.token.admin == true;
    }

    // Users collection (profile metadata, if used)
    match /users/{userId} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}
```

> **Note:** To grant admin access, set `admin: true` as a [custom claim](https://firebase.google.com/docs/auth/admin/custom-claims) using the Firebase Admin SDK or a Cloud Function.

---

### 4. Environment Variables

Copy the example file and fill in your Firebase values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=1:your_sender_id:web:your_app_id
```

> ⚠️ Never commit your real `.env` to version control. It is already in `.gitignore`.

---

### 5. Run Locally

```bash
npm run dev
```

The app will be available at **http://localhost:5173**.

---

### 6. Production Build

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## ☁️ Deploy to Vercel

### Option A — Vercel CLI (recommended)

```bash
npm install -g vercel
vercel --prod
```

Follow the prompts. When asked for the **build command**, use `npm run build`. The **output directory** is `dist`.

### Option B — Vercel Dashboard (no CLI)

1. Push your code to **GitHub / GitLab / Bitbucket**.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Set **Framework Preset** to **Vite**.
4. Add your environment variables in **Settings → Environment Variables** (same keys as your `.env`).
5. Click **Deploy**.

The `vercel.json` file already configures SPA routing rewrites:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 🌐 Environment Variables Reference

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket URL |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID |

> All variables **must** be prefixed with `VITE_` to be exposed to the browser by Vite.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| Backend / DB | Firebase (Firestore, Auth, Storage) |
| Maps | Leaflet + React Leaflet |
| Charts | Recharts |
| Icons | React Icons (Font Awesome 5) |
| Deployment | Vercel |

---

## 📄 License

MIT © 2026 CivicConnect
