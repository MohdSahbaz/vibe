# 🎨 VibeNow Frontend

A high-performance React client built with Vite and Tailwind.

## 🏗️ Architecture
- `/src/pages`: Full-page views (Dashboard, EventDetails, Onboarding).
- `/src/components`:
  - `/ui`: Atomic components (Buttons, Inputs, Modals).
  - `/dashboard`: Feature-specific components (EventCards, Filters).
  - `/chat`: Real-time chat panel.
- `/src/context`: Auth and Global State.
- `/src/lib`: Utilities and centralized `api` axios instance.

## 📱 Responsiveness
- **Desktop (≥1024px)**: Uses split-view layouts (e.g., Sidebar chat).
- **Mobile (≤768px)**: Pure full-page experience for readability.
- **Micro-screens (320px)**: Edge-to-edge safe padding.

## ⚡ Design Tokens
- **Primary**: Indigo/Violet
- **Accent**: Fuchsia
- **Surface**: Glassmorphism (Card backdrop-blur)
- **Typography**: Inter (System Font fallback)

## 🛠️ Key Components
- `EventChatPanel`: Dual-mode chat (Sidebar vs Full Page).
- `CreateEventModal`: GPS-powered location selection.
- `NotificationDropdown`: Real-time toast and badge tracking.
