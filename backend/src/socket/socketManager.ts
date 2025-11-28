import { Server, Socket } from 'socket.io';

/**
 * Interfaces for Socket Data
 */
interface DrawData {
    path: any; // Fabric.js path object
    color: string;
    width: number;
}

interface CursorData {
    x: number;
    y: number;
    username: string;
}

/**
 * Setup Socket.io Event Listeners
 * @param io Socket.io Server Instance
 */
export const setupSocketManager = (io: Server) => {
    io.on('connection', (socket: Socket) => {
        console.log(`User connected: ${socket.id}`);

        // Join a specific whiteboard session
        socket.on('join-session', (sessionId: string) => {
            socket.join(sessionId);
            console.log(`User ${socket.id} joined session ${sessionId}`);
        });

        // Handle drawing events
        socket.on('draw', (data: { sessionId: string; drawData: DrawData }) => {
            // Broadcast to everyone else in the room
            socket.to(data.sessionId).emit('draw', data.drawData);
        });

        // Handle cursor movement
        socket.on('cursor-move', (data: { sessionId: string; cursorData: CursorData }) => {
            socket.to(data.sessionId).emit('cursor-move', { ...data.cursorData, userId: socket.id });
        });

        // Handle chat messages
        socket.on('send-message', (data: { sessionId: string; message: any }) => {
            socket.to(data.sessionId).emit('receive-message', data.message);
        });

        // Handle clear board event
        socket.on('clear', (sessionId: string) => {
            socket.to(sessionId).emit('clear');
        });

        // Handle background change
        socket.on('background-change', (data: { sessionId: string; color: string }) => {
            socket.to(data.sessionId).emit('background-change', { color: data.color });
        });

        // Handle shapes and sticky notes (objects)
        socket.on('add-object', (data: { sessionId: string; objectData: any }) => {
            socket.to(data.sessionId).emit('add-object', data.objectData);
        });

        // Handle page navigation
        socket.on('page-change', (data: { sessionId: string; pageNum: number }) => {
            socket.to(data.sessionId).emit('page-change', { pageNum: data.pageNum });
        });

        socket.on('page-created', (data: { sessionId: string; totalPages: number }) => {
            socket.to(data.sessionId).emit('page-created', { totalPages: data.totalPages });
        });

        socket.on('page-deleted', (data: { sessionId: string; deletedPage: number; totalPages: number }) => {
            socket.to(data.sessionId).emit('page-deleted', {
                deletedPage: data.deletedPage,
                totalPages: data.totalPages
            });
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });
};
