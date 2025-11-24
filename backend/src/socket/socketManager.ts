import { Server, Socket } from 'socket.io';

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

export const setupSocketManager = (io: Server) => {
    io.on('connection', (socket: Socket) => {
        console.log('User connected:', socket.id);

        socket.on('join-session', (sessionId: string) => {
            socket.join(sessionId);
            console.log(`User ${socket.id} joined session ${sessionId}`);
        });

        socket.on('draw', (data: { sessionId: string; drawData: DrawData }) => {
            socket.to(data.sessionId).emit('draw', data.drawData);
        });

        socket.on('cursor-move', (data: { sessionId: string; cursorData: CursorData }) => {
            socket.to(data.sessionId).emit('cursor-move', { ...data.cursorData, userId: socket.id });
        });

        socket.on('clear', (sessionId: string) => {
            socket.to(sessionId).emit('clear');
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};
