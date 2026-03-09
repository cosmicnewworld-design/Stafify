
document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & UTILITIES ---
    let talentUid = null;
    const getToken = () => localStorage.getItem('firebaseIdToken');
    const getUserType = () => localStorage.getItem('userType');

    // --- ELEMENT SELECTORS ---
    const messageBtnContainer = document.getElementById('message-btn-container'); // A new container for the button

    // --- INITIALIZATION ---
    const init = async () => {
        const params = new URLSearchParams(window.location.search);
        talentUid = params.get('uid');
        if (!talentUid) { /* handle error */ return; }

        // Fetch data
        await fetchAndRenderProfile(talentUid);

        // Conditionally render the message button
        if (getToken() && getUserType() === 'employer') {
            renderMessageButton();
        }
    };

    // --- PROFILE & REVIEW LOGIC ---
    // ... (existing functions to fetch and render profile, reviews, etc.)

    // --- MESSAGING BUTTON LOGIC ---
    function renderMessageButton() {
        const messageBtn = document.createElement('button');
        messageBtn.textContent = 'Message Talent';
        messageBtn.className = 'btn';
        messageBtn.id = 'message-talent-btn';
        messageBtn.addEventListener('click', handleStartConversation);
        
        // Assuming a container `message-btn-container` exists in the HTML
        const container = document.getElementById('booking-section'); // Let's place it near the booking button
        if (container) {
             container.insertAdjacentElement('afterbegin', messageBtn); // Add it before the booking button
        }
    }

    async function handleStartConversation() {
        if (!talentUid) return;

        try {
            // This endpoint either gets an existing conversation or creates a new one
            const response = await fetch('/api/conversations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({ recipientUid: talentUid })
            });

            if (!response.ok) throw new Error('Could not start conversation.');

            const { conversationId } = await response.json();

            // Redirect the user to the messages page, with the new conversation pre-selected
            // Note: Pre-selecting is an enhancement; for now, we just redirect.
            window.location.href = `/messages.html`;

        } catch (error) {
            alert(error.message);
        }
    }

    init();
});
