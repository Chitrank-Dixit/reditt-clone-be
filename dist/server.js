"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const db_1 = __importDefault(require("./config/db"));
const chat_1 = __importDefault(require("./socket/chat"));
const PORT = process.env.PORT || 5000;
const SERVICE_TYPE = process.env.SERVICE_TYPE || 'all';
(0, db_1.default)();
const server = http_1.default.createServer(app_1.default);
if (SERVICE_TYPE === 'socket' || SERVICE_TYPE === 'all') {
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });
    (0, chat_1.default)(io);
    console.log('Socket.io initialized');
}
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${SERVICE_TYPE} mode`);
});
