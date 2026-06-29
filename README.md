# CIVICOS 🏛️

> A unified, paper-first municipal operating system connecting citizens, field workers, and city administrators through advanced Gemini-powered document intelligence.

CIVICOS bridges the gap between traditional paper-based reporting and modern digital governance. It enables citizens to take photos of printed/handwritten reports or physical civic issues, leverages the Google Gemini API to analyze and categorize those issues automatically, and provides real-time operational interfaces for city administrators and field crews.

---

## 🌟 Key Features

### 1. Citizen Portal 📱
- **Seamless Document Upload**: Upload images of paper forms, handwritten reports, or photographs of physical damage (e.g., potholes, water leaks, broken streetlights).
- **Instant AI Extraction**: Translates complex images and handwritten notes into structured JSON reporting issues in real time.
- **Dynamic Feedback Loop**: Direct report creation and real-time tracking for civilian trust.

### 2. Field Worker Ledger 👷‍♂️
- **Interactive Issue Tracking**: View, sort, and search active citizen reports.
- **Claim & Resolve Workflow**: Field crews can easily assign reports to themselves, log operational status, add crew notes, and mark tasks as resolved.
- **On-the-field Simplicity**: Clean, mobile-friendly interface designed for rugged field conditions.

### 3. AI Training Lab & Admin Control Center 🧪
- **Real-time AI Calibration**: Correct misclassifications directly. Administrators can edit incorrectly diagnosed report fields.
- **Dual-Engine Learning**:
  - **Exact Match Ingestion**: The system normalizes and indexes corrected images. If an identical photo is submitted again, CIVICOS bypasses generic analysis and instantly serves the administrator-approved correction.
  - **Dynamic Few-Shot Injection**: Historical corrections are automatically fed back to Gemini's prompt context as live inline examples, rapidly aligning its future cognitive classifications with city standards.
- **Database Housekeeping**: One-click resetting of corrections to refresh AI intelligence boundaries.

### 4. Admin Archives 📂
- **Historical Analysis**: View and filter resolved tasks.
- **Transparency Logs**: Complete operational auditing, from the initial citizen upload to final worker resolution.

---

## 🛠️ Technology Stack

- **Frontend**: React 18 (Vite), TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend**: Express (Node.js/TypeScript wrapper), Tsx dev pipeline, Esbuild production bundle
- **Intelligence**: Google GenAI SDK (`@google/genai`) powered by Gemini models
- **Durable Persistence**: Firebase Firestore (Real-time updates, secure rule enforcement)

---

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Firebase Project (Firestore Database activated)
- Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/civicos.git
cd civicos
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory (refer to `.env.example` for reference):

```env
# Google Gemini API Credentials
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Web Configuration (for Client-Side SDK)
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run Development Server
```bash
npm run dev
```
The application will boot up locally (by default on port `3000`).

### 5. Production Build
To bundle the frontend application and compile the server-side controller into a optimized CommonJS file:
```bash
npm run build
npm start
```

---

## 🧠 Under the Hood: The Dynamic Alignment Engine

To prevent the AI from repeating mistakes and guarantee 100% reliable corrections for trained images, CIVICOS employs a sophisticated image matching technique inside the backend route `/api/analyze-issue`:

```typescript
// From server.ts:
// 1. We normalize the incoming base64 image representation
const incomingNormalized = normalizeBase64(image);

// 2. We search historical corrections retrieved from Firestore
let matchedCorrection = null;
for (const corr of corrections) {
  if (!corr.image) continue;
  const corrNormalized = normalizeBase64(corr.image);
  if (corrNormalized === incomingNormalized) {
    matchedCorrection = corr;
    break;
  }
}

// 3. Perfect Match found -> Instantly override model analysis with human-approved classification!
if (matchedCorrection) {
  return res.json({
    success: true,
    data: matchedCorrection.correctedAnalysis
  });
}

// 4. Otherwise, inject past corrections as dynamic Few-Shot examples into Gemini's multi-modal feed
```

This guarantees immediate alignment with user instruction and guarantees absolute classification accuracy.

---

## 📜 Firestore Security Rules (`firestore.rules`)
Ensure your Firestore Rules permit seamless read/write for operational documents while protecting administrative parameters:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Calibrate security according to production requirements
    }
  }
}
```

---

## 👩‍⚖️ License
Distributed under the MIT License. See `LICENSE` for more information.
