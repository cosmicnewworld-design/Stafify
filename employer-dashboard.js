
document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & UTILITIES ---
    let currentBookingForReview = null;
    const getToken = () => localStorage.getItem('firebaseIdToken');

    // --- ELEMENT SELECTORS ---
    const sentBookingsContainer = document.getElementById('sent-bookings-container');
    const reviewModal = document.getElementById('review-modal');
    const closeModalBtn = document.getElementById('close-review-modal');
    const reviewForm = document.getElementById('review-form');
    const starRatingInput = document.getElementById('star-rating-input');
    const reviewRatingInput = document.getElementById('review-rating');
    const reviewStatus = document.getElementById('review-status');
    
    // --- EVENT LISTENERS ---
    closeModalBtn.addEventListener('click', () => reviewModal.style.display = 'none');
    reviewForm.addEventListener('submit', handleReviewSubmit);
    starRatingInput.addEventListener('click', handleStarRating);

    // --- MAIN INITIALIZATION ---
    const init = () => {
        firebase.auth().onAuthStateChanged(user => {
            if (user && getToken()) {
                fetchAndRenderSentBookings();
                // Other init functions like fetchAndDisplayTalent();
            } else { /* ... */ }
        });
    };

    // --- BOOKING & REVIEW LOGIC ---
    async function fetchAndRenderSentBookings() {
        // ... (existing code to fetch bookings) ...
        const bookings = []; // assume this is fetched
        renderSentBookings(bookings)
    }

    function renderSentBookings(bookings) {
        sentBookingsContainer.innerHTML = '';
        if (bookings.length === 0) {
            sentBookingsContainer.innerHTML = '<p>No sent bookings.</p>';
            return;
        }

        bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'booking-card';
            // ... (code to render booking details)

            // Add 'Leave a Review' button for confirmed bookings
            if (booking.status === 'confirmed') {
                const reviewBtn = document.createElement('button');
                reviewBtn.textContent = 'Leave a Review';
                reviewBtn.className = 'btn review-btn';
                reviewBtn.onclick = () => openReviewModal(booking);
                card.appendChild(reviewBtn);
            }
            sentBookingsContainer.appendChild(card);
        });
    }

    function openReviewModal(booking) {
        currentBookingForReview = booking;
        reviewForm.reset();
        reviewStatus.textContent = '';
        resetStars();
        reviewModal.style.display = 'block';
    }

    async function handleReviewSubmit(e) {
        e.preventDefault();
        const rating = reviewRatingInput.value;
        if (rating === '0') {
            reviewStatus.textContent = 'Please select a rating.';
            return;
        }

        reviewStatus.textContent = 'Submitting...';
        try {
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    bookingId: currentBookingForReview.id,
                    talentUid: currentBookingForReview.talentUid,
                    rating: rating,
                    comment: document.getElementById('review-comment').value
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            reviewStatus.textContent = 'Review submitted! Thank you.';
            setTimeout(() => { reviewModal.style.display = 'none'; fetchAndRenderSentBookings(); }, 2000);

        } catch (error) {
            reviewStatus.textContent = `Error: ${error.message}`;
        }
    }

    // --- STAR RATING UI LOGIC ---
    function handleStarRating(e) {
        if (!e.target.matches('.star')) return;
        const ratingValue = e.target.dataset.value;
        reviewRatingInput.value = ratingValue;
        updateStars(ratingValue);
    }
    
    function updateStars(value) {
        const stars = [...starRatingInput.children];
        stars.forEach(star => {
            star.classList.toggle('selected', star.dataset.value <= value);
        });
    }

    function resetStars() {
        updateStars(0);
        reviewRatingInput.value = '0';
    }

    init();
});
