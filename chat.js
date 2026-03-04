
document.addEventListener('DOMContentLoaded', () => {
    // --- SECURITY: Input Sanitizer Function ---
    const sanitize = (str) => {
        const temp = document.createElement('div');
        temp.textContent = str; // Use textContent to prevent script execution
        return temp.innerHTML;
    };

    // --- ELEMENT SELECTORS ---
    const messagesArea = document.getElementById('messages-area');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const chatHeader = document.getElementById('chat-header');
    const conversationsList = document.getElementById('conversations-list');

    // --- MOCK DATA ---
    const mockConversations = {
        "Ravi Kumar (Plumber)": [
            { text: "Hi, I need a leaky pipe fixed.", from: "received" },
            { text: "Hello! I can help with that. When is a good time?", from: "sent" },
            { text: "<img src=x onerror=alert('Sanitized!')>", from: "received" } // Malicious attempt
        ],
        "Priya S. (Client)": [
            { text: "Hi Rina, just wanted to confirm our booking for the 15th.", from: "received" }
        ]
    };
    
    let activeConversation = "Ravi Kumar (Plumber)";

    // --- RENDER FUNCTIONS ---
    const renderMessages = () => {
        if (!messagesArea) return;
        messagesArea.innerHTML = '';
        const messages = mockConversations[activeConversation] || [];
        
        messages.forEach(msg => {
            const messageEl = document.createElement('div');
            messageEl.className = `message ${msg.from}`;
            // Sanitize the text content before adding it
            messageEl.textContent = msg.text;
            messagesArea.appendChild(messageEl);
        });
        messagesArea.scrollTop = messagesArea.scrollHeight; // Scroll to the bottom
    };

    const renderConversations = () => {
        if (!conversationsList) return;
        conversationsList.innerHTML = '';
        for (const name in mockConversations) {
            const lastMessage = mockConversations[name].slice(-1)[0];
            const conversationEl = document.createElement('div');
            conversationEl.className = `conversation ${name === activeConversation ? 'active' : ''}`;
            conversationEl.dataset.name = name;
            conversationEl.innerHTML = `<h4>${sanitize(name)}</h4><p>${sanitize(lastMessage.text)}</p>`;
            conversationsList.appendChild(conversationEl);
        }
    };

    // --- EVENT HANDLERS ---
    const handleSendMessage = () => {
        const messageText = messageInput.value.trim();
        if (messageText) {
            // Add the new message to our mock data
            mockConversations[activeConversation].push({ text: messageText, from: 'sent' });
            
            // Re-render the messages
            renderMessages(); 
            
            messageInput.value = ''; // Clear the input
        }
    };

    // --- EVENT LISTENERS ---
    if (sendBtn) {
        sendBtn.addEventListener('click', handleSendMessage);
    }

    if (messageInput) {
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSendMessage();
            }
        });
    }

    if (conversationsList) {
        conversationsList.addEventListener('click', (e) => {
            const conversationEl = e.target.closest('.conversation');
            if (conversationEl) {
                activeConversation = conversationEl.dataset.name;
                if(chatHeader) chatHeader.textContent = sanitize(activeConversation);
                renderConversations(); // Re-render to update the 'active' class
                renderMessages();
            }
        });
    }
    
    // --- INITIALIZE ---
    const init = () => {
        if (chatHeader) chatHeader.textContent = sanitize(activeConversation);
        renderConversations();
        renderMessages();
    };

    init();
});
