const socket = io();

const chatForm = document.getElementById('chat-form');
const msgInput = document.getElementById('msg-input');
const messagesDiv = document.getElementById('messages');
const usersList = document.getElementById('users-list');

// Получаем username и role из window переменных, установленных в EJS
const currentUser = window.currentUser;
const currentRole = window.currentRole;

socket.emit('join_chat', { username: currentUser, role: currentRole });

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = msgInput.value.trim();
    if (message) {
        socket.emit('chat_message', message);
        msgInput.value = '';
        msgInput.focus();
    }
});

socket.on('system_message', (msg) => {
    const div = document.createElement('div');
    div.className = 'message system';
    div.textContent = msg;
    messagesDiv.appendChild(div);
    scrollToBottom();
});

socket.on('chat_message', (data) => {
    const div = document.createElement('div');
    const isMe = data.username === currentUser;
    const roleClass = data.role === 'support' ? 'msg-support' : 'msg-client';
    
    div.className = `message ${roleClass} ${isMe ? 'msg-me' : ''}`;
    div.innerHTML = `
        <span class="meta">${data.username} <span>${data.time}</span></span>
        <p class="text">${escapeHtml(data.text)}</p>`;
    messagesDiv.appendChild(div);
    scrollToBottom();
});

socket.on('update_users', (users) => {
    if (usersList) {
        usersList.innerHTML = users.map(user => 
            `<li><span class="user-status">${user.role === 'support' ? '🎧' : '👤'}</span> ${escapeHtml(user.username)}</li>`
        ).join('');
    }
});

function scrollToBottom() {
    if (messagesDiv) {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}