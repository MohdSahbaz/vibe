# 🔌 VibeNow Backend

The engine behind the spontaneity. Node/Express + Prisma.

## 📁 Structure
- `/src/controllers`: Business logic (Auth, Events, Profiles, Messages).
- `/src/routes`: API endpoints.
- `/src/sockets`: Real-time chat handlers.
- `/src/lib`: Shared instances (Prisma client).
- `/prisma`: Schema definition.

## 🛣️ API Endpoints

### Auth
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get token
- `GET /api/auth/me` - Profile verify

### Events
- `GET /api/events` - Live feed (filtered by Vibe)
- `POST /api/events` - Create event
- `POST /api/events/:id/join` - Request to join
- `PUT /api/events/:id/participants/:userId/approve` - (Host Only) Approve user
- `DELETE /api/events/:id/participants/:userId/reject` - (Host Only) Reject user

### Social
- `GET /api/profiles/:id` - View user cards
- `PUT /api/auth/onboard` - Setup profile
- `GET /api/notifications` - User alert history

## 💬 Real-time (Socket.io)
- **Room**: `event_{id}`
- **Join**: `join-room` with `eventId`
- **Send**: `send-message` with `content`
- **Broadcast**: `receive-message`
