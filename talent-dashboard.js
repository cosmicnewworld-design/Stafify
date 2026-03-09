
document.addEventListener('DOMContentLoaded', () => {
    // --- UTILITIES & STATE ---
    const getToken = () => localStorage.getItem('firebaseIdToken');
    const getUid = () => localStorage.getItem('firebaseUid');
    let user = null;

    // --- ELEMENT SELECTORS ---
    const welcomeHeading = document.getElementById('welcome-heading');
    // Profile Form
    const updateForm = document.getElementById('update-form');
    const cityInput = document.getElementById('city');
    const experienceInput = document.getElementById('experience');
    const descriptionInput = document.getElementById('description');
    const updateMessage = document.getElementById('update-message');
    // Portfolio Form
    const uploadForm = document.getElementById('upload-form');
    const portfolioGridContainer = document.getElementById('portfolio-grid-container');
    const uploadMessage = document.getElementById('upload-message');
    // Bookings
    const bookingsListContainer = document.getElementById('bookings-list-container');

    // --- EVENT LISTENERS ---
    updateForm.addEventListener('submit', handleProfileUpdate);
    uploadForm.addEventListener('submit', handlePortfolioUpload);

    // --- INITIALIZATION ---
    const init = () => {
        firebase.auth().onAuthStateChanged(async (currentUser) => {
            if (currentUser) {
                user = currentUser;
                localStorage.setItem('firebaseUid', user.uid);
                const token = await user.getIdToken();
                localStorage.setItem('firebaseIdToken', token);

                fetchUserData();
                fetchAndRenderBookings(); // Fetch bookings on load
            } else {
                window.location.href = '/login.html';
            }
        });
    };

    // --- DATA FETCHING & RENDERING ---
    async function fetchUserData() { /* ... existing code ... */ }
    function renderPortfolio(portfolio) { /* ... existing code ... */ }
    
    // --- BOOKINGS LOGIC ---
    async function fetchAndRenderBookings() {
        bookingsListContainer.innerHTML = '<p>Loading bookings...</p>';
        try {
            const response = await fetch('/api/bookings/talent', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Failed to fetch bookings.');
            
            const bookings = await response.json();
            renderBookings(bookings);
        } catch (error) {
            bookingsListContainer.innerHTML = `<p style="color:red;">${error.message}</p>`;
        }
    }

    function renderBookings(bookings) {
        bookingsListContainer.innerHTML = '';
        if (bookings.length === 0) {
            bookingsListContainer.innerHTML = '<p>You have no booking requests yet.</p>';
            return;
        }
        bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'booking-card';

            const statusClass = `status-${booking.status}`;
            const formattedDate = new Date(booking.bookingDate).toLocaleDateString();
            
            card.innerHTML = `
                <p><strong>From:</strong> ${booking.employerName || 'An employer'}</p>
                <p><strong>Date:</strong> ${formattedDate}</p>
                <p><strong>Message:</strong> ${booking.message || 'No message.'}</p>
                <p><strong>Status:</strong> <span class="booking-status ${statusClass}">${booking.status}</span></p>
            `;

            // Add action buttons if status is 'pending'
            if (booking.status === 'pending') {
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'booking-actions';
                actionsDiv.innerHTML = `
                    <button class="accept-btn">Confirm</button>
                    <button class="decline-btn">Decline</button>
                `;
                card.appendChild(actionsDiv);

                actionsDiv.querySelector('.accept-btn').addEventListener('click', () => updateBookingStatus(booking.id, 'confirmed'));
                actionsDiv.querySelector('.decline-btn').addEventListener('click', () => updateBookingStatus(booking.id, 'declined'));
            }
            bookingsListContainer.appendChild(card);
        });
    }

    async function updateBookingStatus(bookingId, newStatus) {
        try {
            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (!response.ok) throw new Error('Failed to update status.');
            
            fetchAndRenderBookings(); // Refresh the list
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }

    // --- OTHER DASHBOARD FUNCTIONS ---
    async function handleProfileUpdate(e) { /* ... existing code ... */ }
    async function handlePortfolioUpload(e) { /* ... existing code ... */ }
    async function deletePortfolioItem(imageUrl) { /* ... existing code ... */ }

    // --- START ---
    init();
});
