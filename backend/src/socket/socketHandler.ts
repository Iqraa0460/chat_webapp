import { Server, Socket } from 'socket.io';
import * as MessageModel from '../models/message';
import * as UserModel from '../models/user';

// Maps socket.id to username
const socketToUser = new Map<string, string>();
// Maps username to Set of socket ids (to support multiple tabs for the same user)
const userToSockets = new Map<string, Set<string>>();

export function setupSocketIO(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User joins the chat with a username
    socket.on('join', async (username: string) => {
      if (!username || username.trim() === '') return;
      const cleanUsername = username.trim();

      console.log(`User joined: ${cleanUsername} (Socket: ${socket.id})`);

      // Store association
      socketToUser.set(socket.id, cleanUsername);
      if (!userToSockets.has(cleanUsername)) {
        userToSockets.set(cleanUsername, new Set());
      }
      userToSockets.get(cleanUsername)!.add(socket.id);

      try {
        // Set user to online in database
        await UserModel.upsertUser(cleanUsername, 'online');

        // Broadcast to everyone that a user has connected
        io.emit('user_status_change', {
          username: cleanUsername,
          status: 'online',
          last_seen: new Date().toISOString()
        });

        // Send current list of online users to the newly joined client
        const onlineUsers = await UserModel.getOnlineUsers();
        socket.emit('online_users', onlineUsers);
      } catch (err) {
        console.error('Error on join socket event:', err);
      }
    });

    // Client sends a new message
    socket.on('send_message', async (data: { sender: string; text: string }) => {
      const { sender, text } = data;
      if (!sender || !text || text.trim() === '') return;

      try {
        // Save to SQLite
        const message = await MessageModel.createMessage(sender, text);
        
        // Broadcast the message to all connected clients (including sender)
        io.emit('message', message);
      } catch (err) {
        console.error('Error saving/broadcasting socket message:', err);
        socket.emit('error', { message: 'Failed to deliver message' });
      }
    });

    // Client starts typing
    socket.on('typing', (username: string) => {
      if (!username) return;
      // Broadcast typing indicator to all OTHER clients
      socket.broadcast.emit('typing', username);
    });

    // Client stops typing
    socket.on('stop_typing', (username: string) => {
      if (!username) return;
      // Broadcast stop typing to all OTHER clients
      socket.broadcast.emit('stop_typing', username);
    });

    // Client disconnects
    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);
      
      const username = socketToUser.get(socket.id);
      if (!username) return;

      // Remove from socket list
      socketToUser.delete(socket.id);
      
      const sockets = userToSockets.get(username);
      if (sockets) {
        sockets.delete(socket.id);
        
        // If this was the user's last open connection (no other tabs open)
        if (sockets.size === 0) {
          userToSockets.delete(username);
          
          try {
            // Set user to offline in database
            await UserModel.setUserStatus(username, 'offline');
            
            // Broadcast user went offline
            io.emit('user_status_change', {
              username,
              status: 'offline',
              last_seen: new Date().toISOString()
            });
            console.log(`User offline: ${username} (no active connections remaining)`);
          } catch (err) {
            console.error('Error setting user status on disconnect:', err);
          }
        }
      }
    });
  });
}
