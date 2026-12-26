# StudyAI — Focused AI Study Workspace

Upload PDFs, generate structured notes, drill flashcards, take multiple-choice quizzes, and ask an AI tutor grounded in your documents — powered by Groq (`llama-3.1-8b-instant`).

## Tech Stack

- **Frontend:** React 18, Vite 7, Tailwind CSS v4, Framer Motion, Recharts, Lucide React
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT Auth, Helmet, Rate Limiting
- **AI:** Groq API (`llama-3.1-8b-instant`)

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API key ([console.groq.com](https://console.groq.com))

### 1. Install Dependencies

```bash
# Server
cd studyai/server
npm install

# Client
cd ../client
npm install
```

### 2. Configure Environment

Copy the example files and fill in your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Server environment (`server/.env`):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/studyai
JWT_SECRET=your_secret_here
GROQ_API_KEY=gsk_your_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

Client environment (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 — Server
cd server && npm run dev

# Terminal 2 — Client
cd client && npm run dev
```

Open `http://localhost:5173`.

## Features

- **PDF Upload** — Drag & drop PDFs (up to 10 MB) with text extraction and toggleable PDF/text reader
- **Smart Notes** — Structured TL;DR, collapsible sections, bullet points, key terms, and one-click copy
- **Flashcards** — 3D flip cards with shuffle and keyboard navigation (`Space`, `←`, `→`)
- **Quiz Mode** — 10-question MCQs with explanations, instant feedback, retake option, and attempt history
- **AI Tutor** — Document-grounded chat with conversation persistence
- **Progress Tracking** — Study streaks, session counts, average scores, and performance charts
