import { Server } from 'socket.io';
import Message from '../models/Message';

const chatSocket = (io: Server) => {
    io.on('connection', (socket) => {
        console.log('A user connected: ' + socket.id);

        socket.on('join', (userId) => {
            socket.join(userId);
            console.log(`User ${userId} joined their room`);
        });

        socket.on('sendMessage', async ({ senderId, receiverId, content }) => {
            try {
                const message = await Message.create({
                    sender: senderId,
                    receiver: receiverId,
                    content,
                });

                io.to(receiverId).emit('newMessage', message);
                io.to(senderId).emit('messageSent', message);
            } catch (error) {
                console.error(error);
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected');
        });
    });
};

export default chatSocket;
