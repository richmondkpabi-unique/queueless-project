const pool = require('../config/database');

// Local real-time state mirror for fast performance memory caching
let activeQueue = [];
let ticketSequencer = 100;

const queueController = {
    // 1. Process a student joining the line
    handleStudentJoin: async (socket, io, data) => {
        ticketSequencer++;
        const ticketNumber = `STU-${ticketSequencer}`;
        
        const newStudent = {
            socketId: socket.id,
            ticketNumber: ticketNumber,
            name: data.name,
            reason: data.reason,
            joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        activeQueue.push(newStudent);

        // OPTIONAL PRO-TIP: You can insert data directly to Postgres here async:
         await pool.query('INSERT INTO queue_tickets(ticket_number, name) VALUES($1, $2)', [ticketNumber, data.name]);

        // Route unique confirmation payload to the specific signing student
        socket.emit('ticketAssigned', newStudent);

        // Broadcast updated structural line out to everyone instantly
        io.emit('queueSync', activeQueue);
    },

    // 2. Process administrative operator dispatching the front of the line
    handleNextStudent: (io) => {
        if (activeQueue.length > 0) {
            const processedStudent = activeQueue.shift(); // Remove index zero
            
            // Broadcast alert event to let the student know they are summoned
            io.emit('studentSummoned', processedStudent);
            
            // Push down updated indices to remaining waiting sockets
            io.emit('queueSync', activeQueue);
        }
    },

    // 3. Clear memory on disconnection anomalies
    handleDisconnect: (socket, io) => {
        // Automatically drop student if they close app while waiting in queue
        activeQueue = activeQueue.filter(student => student.socketId !== socket.id);
        io.emit('queueSync', activeQueue);
    },

    // 4. HTTP API fallback utility
    getLiveQueueArray: (req, res) => {
        res.status(200).json(activeQueue);
    }
};

module.exports = queueController;