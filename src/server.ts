import app from './app';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db';
import chatSocket from './socket/chat';

const PORT = process.env.PORT || 5000;
const SERVICE_TYPE = process.env.SERVICE_TYPE || 'all';

connectDB();

const server = http.createServer(app);

if (SERVICE_TYPE === 'socket' || SERVICE_TYPE === 'all') {
    const io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });

    chatSocket(io);
    console.log('Socket.io initialized');
}

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${SERVICE_TYPE} mode`);
});
