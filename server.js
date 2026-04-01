const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Allow connections from your React app
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// The Switchboard Logic
io.on('connection', (socket) => {
  console.log('🟢 A user connected:', socket.id);

  // When a user wants to track a specific code
  socket.on('join-room', (roomCode) => {
    socket.join(roomCode);
    console.log(`User ${socket.id} joined room: ${roomCode}`);
  });

  // When a user stops tracking
  socket.on('leave-room', (roomCode) => {
    socket.leave(roomCode);
    console.log(`User ${socket.id} left room: ${roomCode}`);
  });

  // When a phone sends a new GPS coordinate
  socket.on('location-update', (roomCode, locationData) => {
    // Forward this location to anyone listening in that room
    socket.to(roomCode).emit('user-location', roomCode, locationData);
  });

  socket.on('disconnect', () => {
    console.log('🔴 User disconnected:', socket.id);
  });
});

// Start the engine on port 3001 to avoid the Vite collision
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 GeoProxi Switchboard running on http://localhost:${PORT}`);
});