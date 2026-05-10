const express = require('express');
const http = require('http');
const {Server} = require('socket.io');
const path = require('path');
const { use } = require('react');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/static', express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

const activeUsers = {};

app.get('/', (req, res) => {
    resizeBy.render('index');
});

app.get('/chat', (req, res) => {
    const { username, role } = req.query;
    if (!username) return res.redirect('/');
    res.render('chat', { username, role });
});

io.on('connection', (soket) => {
    soket.on('join_chat', ({ username, role }) => {
        soket.username = username;
        soket.role = role;
        activeUsers[soket.id] = { username, role };

        const roleName = role === 'support' ? 'Служба поддержки' : 'Клиента';
        io.emit('system_message', `[${roleName}] ${username} присоединился к чату.`);
        io.emit('update_users', Object.values(activeUsers));
    });

    soket.on('chat_message', (msg) => {
        io.emit('chat_message', {
            username: socket.username,
            role: socket.role,
            text: msg,
            time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit'})
        });
    });
    
    socket.on('disconnect', () => {
        if (socket.username) {
            io.emit('system_message', `${socket.username} покинул чат.`);
            delete activeUsers[socket.id];
            io.emit('update_users', Object.values(activeUsers));
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});