
document.addEventListener('DOMContentLoaded', async () => {
    // --- UTILITY FUNCTIONS ---
    const sanitize = (str) => {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    };
    
    const renderStars = (rating) => '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));

    // --- ELEMENT SELECTORS ---
    const profileContainer = document.getElementById('profile-container');
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.querySelector(".close-btn");
    const bookingForm = document.getElementById('booking-form');
    const talentId = new URLSearchParams(window.location.search).get('id');

    if (!talentId) {
        profileContainer.innerHTML = '<p>No talent ID provided in the URL.</p>';
        return;
    }

    // --- RENDER FUNCTION ---
    const renderProfile = (talent) => {
        const verifiedBadge = talent.isVerified ? `<span class="verified-badge">✓ Verified</span>` : '';
        const starRating = renderStars(talent.rating);

        const portfolioHTML = talent.portfolio.length > 0 
            ? `<section class="portfolio-section"><h3>Portfolio</h3><div class="portfolio-grid">${talent.portfolio.map(img => `<img src="${sanitize(img)}" alt="Portfolio image">`).join('')}</div></section>` 
            : '';
        
        const reviewsHTML = `<section class="reviews-section"><h3>Reviews (${talent.reviewCount})</h3><div id="reviews-list">${talent.reviews.map(review => `
            <div class="review-card">
                <div class="review-header"><strong>${sanitize(review.user)}</strong><span class="rating-stars">${renderStars(review.rating)}</span></div>
                <p>${sanitize(review.comment)}</p>
            </div>`).join('')}</div></section>`;

        const reviewFormHTML = `
            <section class="review-form-section"><h3>Write a Review</h3><form id="review-form"><div class="review-form-stars" data-rating="0">${[...Array(5)].map((_, i) => `<span class="star" data-value="${i + 1}">☆</span>`).join('')}</div><textarea id="review-comment" placeholder="Share your experience..." required></textarea><button type="submit">Submit Review</button><p id="review-message" style="margin-top: 1rem;"></p></form></section>`;

        profileContainer.innerHTML = `
            <header class="profile-header">
                <img src="https://i.pravatar.cc/150?u=${sanitize(talent.id)}" alt="${sanitize(talent.name)}" class="profile-pic">
                <div>
                    <h2 class="profile-name">${sanitize(talent.name)} ${verifiedBadge}</h2>
                    <div class="rating-info"><span class="rating-stars">${starRating}</span><span class="review-count">(${talent.reviewCount} reviews)</span></div>
                    <div class="action-buttons">
                        <a href="/chat.html?talent=${encodeURIComponent(talent.name)}" class="contact-button">Message</a>
                        <button id="book-now-btn" class="book-now-button">Book Now</button>
                    </div>
                </div>
            </header>
            <section class="profile-details">
                <div class="detail-item"><h4>Category</h4><p>${sanitize(talent.category)}</p></div>
                <div class="detail-item"><h4>Experience</h4><p>${talent.experience} years</p></div>
                <div class="detail-item"><h4>Location</h4><p>${sanitize(talent.city)}</p></div>
            </section>
            <section class="detail-item"><h4>About</h4><p>${sanitize(talent.description)}</p></section>
            ${portfolioHTML}
            ${reviewsHTML}
            ${reviewFormHTML}
        `;
        
        // After rendering, add event listeners
        addEventListeners(talent.name);
    };

    // --- EVENT LISTENERS ---
    const addEventListeners = (talentName) => {
        // Booking Modal listeners
        const bookBtn = document.getElementById('book-now-btn');
        if (bookBtn && modal) {
            document.querySelector('#booking-modal h3').textContent = `Book ${sanitize(talentName)}`;
            bookBtn.onclick = () => { modal.style.display = "block"; };
            closeBtn.onclick = () => { modal.style.display = "none"; };
        }

        // Review form listeners
        const reviewForm = document.getElementById('review-form');
        const starsContainer = reviewForm.querySelector('.review-form-stars');
        starsContainer.addEventListener('click', e => {
            if (e.target.classList.contains('star')) {
                const rating = e.target.dataset.value;
                starsContainer.dataset.rating = rating;
                Array.from(starsContainer.children).forEach((star, index) => { star.innerHTML = index < rating ? '★' : '☆'; });
            }
        });
        reviewForm.addEventListener('submit', e => {
            e.preventDefault();
            const comment = sanitize(document.getElementById('review-comment').value);
            document.getElementById('review-message').textContent = "Thank you for your review!";
            // Logic to add review to list would go here
            reviewForm.reset();
        });
    };
    
    window.onclick = (event) => {
        if (event.target == modal) { modal.style.display = "none"; }
    };

    if (bookingForm) {
        bookingForm.addEventListener('submit', e => {
            e.preventDefault();
            const msg = document.getElementById('booking-message');
            msg.textContent = "Booking request sent successfully!";
            setTimeout(() => {
                if(modal) modal.style.display = "none";
                msg.textContent = "";
            }, 2500);
        });
    }

    // --- FETCH DATA & INITIALIZE ---
    try {
        const response = await fetch('/api/talent');
        if (!response.ok) throw new Error("Could not fetch talent data.");
        
        const talents = await response.json();
        // Add mock details to the fetched data for demo purposes
        const allTalents = talents.map((talent, index) => ({
            ...talent,
            id: index,
            isVerified: index % 2 === 0,
            portfolio: ['https://via.placeholder.com/400x300?text=Portfolio+1', 'https://via.placeholder.com/400x300?text=Portfolio+2'],
            rating: 4.5,
            reviewCount: 12,
            reviews: [{user: 'Client A', rating: 5, comment: 'Amazing work!'}],
            experience: 5, 
            description: talent.description || "A highly skilled professional ready for work."
        }));

        const talent = allTalents.find(t => t.id == talentId);
        if (talent) {
            renderProfile(talent);
        } else {
            profileContainer.innerHTML = `<p>Error: Talent with ID ${sanitize(talentId)} not found.</p>`;
        }
    } catch (error) {
        profileContainer.innerHTML = `<p>Error loading profile: ${error.message}</p>`;
    }
});
