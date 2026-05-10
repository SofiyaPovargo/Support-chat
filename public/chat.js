const socket = io();

const chatForm = document.getElementById('chat-form');
const msgInput = document.getElementById('msg-input');
const messagesDiv = document.getElementById('message');
const usersList = document.getElementById('users-list');

socket.emit('join_chat', { username: currentUser, role: currentRole });

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (msgInput.value.trim()) {
        socket.emit('chat_message', msgInput.value.trim());
        msgInput.value = '';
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
    const roleClass = data.role === 'support' ? 'msg-support' : 'msg-client';
    const isMe = data.username === currentUser ? 'msg-me' : '';

    div.className = `message ${roleClass} ${isMe}`;
    div.innerHTML = `
        <span class="meta">${data.username} <span>${data.time}</span></span>
        <p class="text">${data.text}</p>`;
    messagesDiv.appendChild(div);
    scrollToBottom();
});

socket.on('update_users', (users) => {
    usersList.innerHTML = users.map(user => 
        `<li>${user.role === 'support' ? '🎧' : '👤'} ${user.username}</li>`
    ).join('');
});

function scrollToBottom() {
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}