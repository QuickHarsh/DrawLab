import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupSocketManager } from './socket/socketManager';
import healthRoutes from './routes/health.routes';
import inviteRoutes from './routes/invite.routes';

import { AppDataSource } from './config/data-source';
import whiteboardRoutes from './routes/whiteboard.routes';

// Load environment variables
dotenv.config();

// Initialize Express App
const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', healthRoutes);
app.use('/api', inviteRoutes);
app.use('/api', whiteboardRoutes);

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins (Configure this for production)
        methods: ["GET", "POST"]
    }
});

// Initialize Socket Manager
setupSocketManager(io);

// Start Server
const PORT = process.env.PORT || 5001;

// Initialize Database and Start Server
AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Health check available at http://localhost:${PORT}/api/health`);
        });
    })
    .catch((err) => {
        console.error("Error during Data Source initialization:", err);
    });
