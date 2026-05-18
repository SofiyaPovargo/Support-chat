const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/static', express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

const activeUsers = {};

app.get('/', (req, res) => {
    res.render('index');
});

app.get('/chat', (req, res) => {
    const { username, role } = req.query;
    if (!username) return res.redirect('/');
    res.render('chat', { username, role });
});

io.on('connection', (socket) => {
    console.log('New client connected');

    socket.on('join_chat', ({ username, role }) => {
        socket.username = username;
        socket.role = role;
        activeUsers[socket.id] = { username, role, id: socket.id };

        const roleName = role === 'support' ? 'Служба поддержки' : 'Клиент';
        io.emit('system_message', `[${roleName}] ${username} присоединился к чату.`);
        io.emit('update_users', Object.values(activeUsers));
        
        console.log(`${username} (${role}) joined. Active users:`, Object.keys(activeUsers).length);
    });

    socket.on('chat_message', (msg) => {
        console.log(`Message from ${socket.username}: ${msg}`);
        io.emit('chat_message', {
            username: socket.username,
            role: socket.role,
            text: msg,
            time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        });
    });
    
    socket.on('disconnect', () => {
        if (socket.username) {
            io.emit('system_message', `${socket.username} покинул чат.`);
            delete activeUsers[socket.id];
            io.emit('update_users', Object.values(activeUsers));
            console.log(`${socket.username} disconnected`);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});