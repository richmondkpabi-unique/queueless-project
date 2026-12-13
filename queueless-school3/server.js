const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

const queueController = require('./controllers/queueController');
const queueRoutes = require('./routes/queueRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 5000;

// Middleware parsers and static site routing
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Attach HTTP routes to our controller system
app.use('/api/queue', queueRoutes);

// Establish WebSocket listeners for immediate bidirectional synchronization events
io.on('connection', (socket) => {
    console.log(`🔌 Secured live connection socket: ${socket.id}`);

    // Synchronize newly mounted client screen states immediately
    socket.emit('queueSync', queueController.getLiveQueueArray);

    socket.on('joinQueue', (data) => {
        queueController.handleStudentJoin(socket, io, data);
    });

    socket.on('triggerNextCall', () => {
        queueController.handleNextStudent(io);
    });

    socket.on('disconnect', () => {
        console.log(`❌ Drop connection flagged: ${socket.id}`);
        queueController.handleDisconnect(socket, io);
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Production Architecture online at: http://localhost:${PORT}`);
});