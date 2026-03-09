
document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & UTILITIES ---
    const getToken = () => localStorage.getItem('firebaseIdToken');
    const getUid = () => localStorage.getItem('firebaseUid');
    let activeConversationId = null;
    let pollingInterval = null;

    // --- ELEMENT SELECTORS ---
    const conversationsList = document.getElementById('conversations-list');
    const chatHeader = document.getElementById('chat-header');
    const chatWithName = document.getElementById('chat-with-name');
    const messagesDisplay = document.getElementById('messages-display');
    const messageInputArea = document.getElementById('message-input-area');
    const messageForm = document.getElementById('message-form');
    const messageInput = document.getElementById('message-input');
    const noChatSelected = document.getElementById('no-chat-selected');

    // --- INITIALIZATION ---
    const init = () => {
        firebase.auth().onAuthStateChanged(user => {
            if (user) {
                fetchAndRenderConversations();
            } else {
                window.location.href = '/login.html';
            }
        });

        messageForm.addEventListener('submit', handleMessageSend);
    };

    // --- CONVERSATION LOGIC ---
    async function fetchAndRenderConversations() {
        try {
            const response = await fetch('/api/conversations', { headers: { 'Authorization': `Bearer ${getToken()}` } });
            if (!response.ok) throw new Error('Failed to load conversations.');
            const conversations = await response.json();

            conversationsList.innerHTML = '';
            if (conversations.length === 0) {
                conversationsList.innerHTML = '<p style="text-align: center; padding: 1rem;">No conversations yet.</p>';
                return;
            }

            conversations.forEach(convo => {
                const item = document.createElement('div');
                item.className = 'conversation-item';
                item.dataset.id = convo.id;
                item.innerHTML = `<h4>${convo.otherUser.name}</h4>`;
                item.addEventListener('click', () => selectConversation(convo.id, convo.otherUser.name));
                conversationsList.appendChild(item);
            });
        } catch (error) {
            conversationsList.innerHTML = `<p style="color:red; text-align:center;">${error.message}</p>`;
        }
    }

    function selectConversation(conversationId, otherUserName) {
        if (activeConversationId === conversationId) return;
        activeConversationId = conversationId;

        // Update UI
        document.querySelectorAll('.conversation-item').forEach(item => {
            item.classList.toggle('active', item.dataset.id === conversationId);
        });
        noChatSelected.style.display = 'none';
        chatHeader.style.display = 'block';
        messageInputArea.style.display = 'block';
        chatWithName.textContent = otherUserName;

        fetchAndRenderMessages(conversationId);

        // Start polling for new messages
        if (pollingInterval) clearInterval(pollingInterval);
        pollingInterval = setInterval(() => fetchAndRenderMessages(conversationId, true), 5000); // Poll every 5 seconds
    }

    // --- MESSAGE LOGIC ---
    async function fetchAndRenderMessages(conversationId, isPolling = false) {
        try {
            const response = await fetch(`/api/conversations/${conversationId}/messages`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
            if (!response.ok) throw new Error('Failed to load messages.');
            const messages = await response.json();
            
            if (!isPolling) messagesDisplay.innerHTML = '';

            // Avoid re-rendering all messages if nothing has changed
            if (isPolling && messages.length === messagesDisplay.children.length) return;
            
            messagesDisplay.innerHTML = ''; // Simple re-render

            messages.forEach(msg => {
                const msgDiv = document.createElement('div');
                msgDiv.className = 'message';
                msgDiv.classList.add(msg.senderUid === getUid() ? 'sent' : 'received');
                msgDiv.textContent = msg.text;
                messagesDisplay.appendChild(msgDiv);
            });

            // Scroll to bottom only when a conversation is first opened
            if (!isPolling) {
                 messagesDisplay.scrollTop = messagesDisplay.scrollHeight;
            }
        } catch (error) {
            if (!isPolling) messagesDisplay.innerHTML = `<p style="color:red;">${error.message}</p>`;
        }
    }

    async function handleMessageSend(e) {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (!text || !activeConversationId) return;

        try {
            await fetch(`/api/conversations/${activeConversationId}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
                body: JSON.stringify({ text })
            });
            messageInput.value = '';
            fetchAndRenderMessages(activeConversationId); // Refresh messages after sending
        } catch (error) {
            alert('Failed to send message. Please try again.');
        }
    }

    init();
});
