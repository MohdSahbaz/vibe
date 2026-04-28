# ⚡ VibeNow

**VibeNow** is a premium, spontaneous social platform designed for real-time micro-events. Whether it's a quick coffee, a 5-a-side football game, or a sunset walk, VibeNow helps people connect instantly with others nearby.

---

## ✨ Key Features

- **🚀 Spontaneous Feed**: Real-time broadcast of live "vibes" happening now.
- **🛡️ Join Approval Flow**: Hosts review requests before users can join the vibe or access the chat.
- **💬 Secure Live Chat**: Dedicated socket-based chat rooms for every event (exclusive to approved participants).
- **📍 Smart Location Picker**: Integrated GPS reverse geocoding with manual fallback.
- **🎭 Trust Ecosystem**: Profile verification and trust scores to keep the community safe.
- **🌓 Dynamic Design**: Responsive, premium UI with full Dark Mode support and fluid typography.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS + Vanilla CSS (Premium Aesthetics)
- **Animations**: Framer Motion
- **State/Auth**: Context API + Axios
- **Real-time**: Socket.IO Client

### Backend
- **Runtime**: Node.js + Express
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Security**: JWT, Bcrypt, Helmet, CORS
- **Communication**: Socket.IO

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL instance running

### Installation

1. **Clone the repo**
   ```bash
   git clone <your-repo-url>
   cd VibeNow
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in `backend/`:
   ```env
   DATABASE_URL="postgresql://user:pass@localhost:5432/vibenow"
   JWT_SECRET="your_secret_here"
   PORT=5000
   CLIENT_URL="http://localhost:5173"
   ```
   Run migrations and generate client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```
   Create a `.env` file in `frontend/`:
   ```env
   VITE_API_URL="http://localhost:5000"
   ```

---

## 🏃 Running the App

### Development Mode
**Backend:**
```bash
cd backend
npm run dev
```
**Frontend:**
```bash
cd frontend
npm run dev
```

### Production Build
**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```
**Frontend:**
```bash
cd frontend
npm run build
```

---

## 🔒 Security & Architecture

- **Auth**: JWT-based stateless authentication.
- **Validation**: Strict schema validation using Express Validator.
- **Privacy**: Chat history and participation details are restricted to `JOINED` status entries only.
- **Anti-Spam**: Rate limits and reporting mechanisms included.

---

## 🎨 Design System
The app uses a custom design system focused on:
- **Max Width**: 1440px (Professional Desktop Layout)
- **Safe Zones**: Optimized for 320px mobile screens.
- **Colors**: Vibrant Deep Violet/Indigo gradients with sleek glassmorphism.

---

## 📄 License
Internal MVP - All Rights Reserved.
