const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io (ready for future multiplayer)
const io = new Server(server);

// Serve static frontend assets from the 'public' folder
app.use(express.static(path.join(__dirname, '../public')));

// Set up basic Socket.io connection logging
io.on('connection', (socket) => {
    console.log(`A user connected: ${socket.id}`);

    // Disconnect event
    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Pac-Man game server running on port: ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser.`);
});
