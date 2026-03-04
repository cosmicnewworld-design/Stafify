
document.addEventListener('DOMContentLoaded', () => {
    // --- SECURITY: Input Sanitizer Function ---
    const sanitize = (str) => {
        if (!str) return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    };

    // --- MOCK DATA ---
    let mockData = {
        name: "Rina Sharma",
        city: "Mumbai",
        experience: 4,
        description: "Certified beautician with 4 years of experience in bridal makeup and skincare treatments.",
        portfolio: [
            'https://via.placeholder.com/150/dc143c/ffffff?text=Bridal',
            'https://via.placeholder.com/150/20b2aa/ffffff?text=Skincare'
        ],
        reviews: [
            { user: "Arun Kumar", rating: 5, comment: "Absolutely fantastic! Rina is a true professional." },
            { user: "Sneha Patel", rating: 4, comment: "Very happy with the makeup. Arrived 10 minutes late but the work was great." }
        ],
        bookings: [
            { client: "Priya S.", job: "Bridal makeup for my sister's wedding.", date: "2024-08-15", time: "09:00", status: "pending" },
            { client: "Rohan M.", job: "Makeup for a corporate photoshoot.", date: "2024-08-20", time: "14:00", status: "confirmed" }
        ]
    };

    // --- ELEMENT SELECTORS ---
    const welcomeHeading = document.getElementById('welcome-heading');
    const bookingsContainer = document.getElementById('bookings-list-container');
    const reviewsContainer = document.getElementById('reviews-list-container');
    const portfolioContainer = document.getElementById('portfolio-grid-container');
    const updateForm = document.getElementById('update-form');
    const uploadForm = document.getElementById('upload-form');

    // --- RENDER FUNCTIONS ---
    const renderBookings = () => {
        if (!bookingsContainer) return;
        bookingsContainer.innerHTML = '';
        if (mockData.bookings.length === 0) {
            bookingsContainer.innerHTML = "<p>You have no new booking requests.</p>";
            return;
        }
        mockData.bookings.forEach((booking, index) => {
            const actionsHTML = booking.status === 'pending'
                ? `<div class="booking-actions"><button class="accept-btn" data-index="${index}">Accept</button><button class="decline-btn" data-index="${index}">Decline</button></div>`
                : '';
            bookingsContainer.innerHTML += `
                <div class="booking-card">
                    <p><strong>Client:</strong> ${sanitize(booking.client)}</p>
                    <p><strong>Job:</strong> ${sanitize(booking.job)}</p>
                    <p><strong>Date:</strong> ${sanitize(booking.date)} at ${sanitize(booking.time)}</p>
                    <p><strong>Status:</strong> <span class="booking-status status-${booking.status}">${booking.status}</span></p>
                    ${actionsHTML}
                </div>`;
        });
    };

    const renderReviews = () => {
        if (!reviewsContainer) return;
        reviewsContainer.innerHTML = '';
        const renderStars = (rating) => '★'.repeat(rating) + '☆'.repeat(5 - rating);
        mockData.reviews.forEach(review => {
            reviewsContainer.innerHTML += `
                <div class="review-card">
                    <div class="review-header"><strong>${sanitize(review.user)}</strong><span class="rating-stars">${renderStars(review.rating)}</span></div>
                    <p>${sanitize(review.comment)}</p>
                </div>`;
        });
    };
    
    const renderPortfolio = () => {
        if (!portfolioContainer) return;
        portfolioContainer.innerHTML = '';
        mockData.portfolio.forEach((imgSrc, index) => {
            portfolioContainer.innerHTML += `
                <div class="portfolio-item">
                    <img src="${sanitize(imgSrc)}" alt="Portfolio image ${index + 1}">
                    <button class="delete-btn" data-index="${index}">&times;</button>
                </div>`;
        });
    };

    // --- INITIALIZE VIEW ---
    const init = () => {
        if (welcomeHeading) welcomeHeading.textContent = `Welcome, ${sanitize(mockData.name)}`;
        
        // Populate update form if it exists
        if (updateForm) {
            updateForm.querySelector('#city').value = sanitize(mockData.city);
            updateForm.querySelector('#experience').value = sanitize(mockData.experience);
            updateForm.querySelector('#description').value = sanitize(mockData.description);
        }

        renderBookings();
        renderReviews();
        renderPortfolio();
    };

    // --- EVENT LISTENERS ---
    if (bookingsContainer) {
        bookingsContainer.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            if (!index) return;
            if (e.target.classList.contains('accept-btn')) {
                mockData.bookings[index].status = 'confirmed';
                renderBookings();
            } else if (e.target.classList.contains('decline-btn')) {
                mockData.bookings[index].status = 'declined';
                renderBookings();
            }
        });
    }

    if (portfolioContainer) {
         portfolioContainer.addEventListener('click', e => {
            if (e.target.classList.contains('delete-btn')) {
                mockData.portfolio.splice(e.target.dataset.index, 1);
                renderPortfolio();
            }
        });
    }
    
    if (uploadForm) {
        uploadForm.addEventListener('submit', e => {
            e.preventDefault();
            const uploadMessage = document.getElementById('upload-message');
            if (uploadForm.querySelector('#portfolio-upload').files.length > 0) {
                 mockData.portfolio.push(`https://via.placeholder.com/150/6a5acd/ffffff?text=New`);
                 renderPortfolio();
                 if(uploadMessage) uploadMessage.textContent = "Image uploaded!";
            } else {
                 if(uploadMessage) uploadMessage.textContent = "Please select a file.";
            }
        });
    }

    if (updateForm) {
        updateForm.addEventListener('submit', e => {
            e.preventDefault();
            const updateMessage = document.getElementById('update-message');
            if(updateMessage) updateMessage.textContent = "Profile updated successfully!";
        });
    }

    // --- START THE APPLICATION ---
    init();
});
