import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api';
import { setupSocketIO } from './socket/socketHandler';
import { getDatabase } from './config/db';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Configure CORS
const corsOrigin = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.CORS_ORIGIN
].filter(Boolean) as string[];

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST'],
  credentials: true
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root welcome endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: "Welcome to the Premium Chat Application Server API!",
    health: `${req.protocol}://${req.get('host')}/health`,
    history: `${req.protocol}://${req.get('host')}/api/messages`
  });
});


// Configure Socket.io
const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Setup socket events
setupSocketIO(io);

// Initialize DB and start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to Database
    await getDatabase();
    
    server.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`🚀 Chat Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`📶 Server URL: http://localhost:${PORT}`);
      console.log(`🌐 Websocket enabled with CORS origin: ${corsOrigin}`);
      console.log(`=========================================`);
    });
  } catch (error) {
    console.error('Fatal error starting the chat server:', error);
    process.exit(1);
  }
}

startServer();
