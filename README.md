# Premium Real-Time Chat Application

A high-performance, real-time chat application with a premium glassmorphic dark theme. Built using **React + TypeScript + Vite** for the frontend, and **Node.js + Express + Socket.io** for the backend, with **SQLite** for message persistence.

---

## Technical Stack & Features

- **Frontend**: React 19, Vite, TypeScript, Socket.io-client.
- **Backend**: Node.js, Express, Socket.io, TypeScript.
- **Database**: SQLite (`sqlite3` + `sqlite` promise library).
- **Real-Time Communication**: Socket.io (Mandatory requirement).
- **Key Features & Bonuses Completed**:
  - ⚡ **Instant Delivery**: Zero-refresh messaging broadcasted in real-time.
  - 🔄 **History Persistence**: SQLite database stores messages; history loads instantly upon joining or refreshing.
  - 🔑 **Dummy Login**: Username-based session cache and authentication (persisted via `localStorage`).
  - ✍️ **Typing Indicators**: Shows who is typing dynamically with debounce support.
  - 🟢 **Online/Offline Status**: Lists online users instantly, including robust multi-tab state tracking (status only changes to offline when all tabs for that user are closed).
  - 💫 **Premium UI**: Crafted with custom Vanilla CSS variables, high-blur glassmorphic overlays, glowing active buttons, custom Google fonts (`Outfit` + `Plus Jakarta Sans`), and subtle micro-animations.

---

## Project Structure

```
/2 assignment
  ├── backend/               # Node.js + Express Server
  │   ├── src/
  │   │   ├── config/        # Database & Server config
  │   │   ├── controllers/   # Route controllers (Messages, Users)
  │   │   ├── models/        # SQLite operations (Data Access Layer)
  │   │   ├── routes/        # Express API endpoints
  │   │   ├── socket/        # Socket.io connection logic
  │   │   └── index.ts       # Application entry point
  │   └── package.json
  │
  ├── frontend/              # Vite + React App
  │   ├── src/
  │   │   ├── components/    # ChatRoom, Sidebar, MessageList, InputBar, Login
  │   │   ├── context/       # Auth and Socket state providers
  │   │   ├── index.css      # Custom UI theme variables & resetting
  │   │   └── main.tsx       # Vite entry point
  │   └── package.json
  └── README.md
```

---

## Getting Started

### Prerequisites
Make sure you have Node.js (v18 or higher) and npm installed. Check with:
```bash
node -v
npm -v
```

---

### Step 1: Running the Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (Optional, defaults are provided):
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   DATABASE_FILE=./database.sqlite
   CORS_ORIGIN=http://localhost:5173
   NODE_ENV=development
   ```
4. Run in development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   *The SQLite database will automatically initialize at the specified path on startup.*

---

### Step 2: Running the Frontend

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify environment configuration:
   A `.env` file should exist in the `frontend/` directory with:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to the displayed URL (typically `http://localhost:5173`).

---

## Design Decisions

1. **Monorepo Separation**: Keeps frontend static presentation and backend logic decoupled, easing development and testing.
2. **TypeScript Implementation**: Used end-to-end to prevent runtime type errors and structure model types (e.g. `User`, `Message`) cleanly.
3. **Data Persistence**: Chosen **SQLite** as it provides robust SQL querying, indexes, and constraints with zero configuration overhead, writing straight to a local file.
4. **Vanilla CSS variables**: Designed a premium theme using CSS Custom Properties inside `index.css`. This avoids CSS bloat, respects guidelines, and achieves smooth transitions and high-performance blur filters.
5. **Session Persistence**: Storing user authentication credentials in `localStorage` ensures that users are not kicked out when refreshing their browser.
6. **Multi-Tab Support**: On the backend, we track users using a `Map<string, Set<string>>` of their active sockets. If they open three tabs, they are not toggled to offline until they close the final tab.

---

## Assumptions Made

1. **Single Chat Room**: Since the objective requested a real-time chat application, we assumed a global "Public Lounge" room is the default experience for all connected users.
2. **Auto-Register User on Message POST**: If a REST API request lands on `POST /api/messages` for a user who hasn't registered (dummy login), the backend automatically registers the user into SQLite database to avoid foreign key constraint issues.
3. **Local Dev URLs**: Assumed the frontend runs on port `5173` and backend runs on port `5000` by default.
