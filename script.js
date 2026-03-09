
document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the skill-hub page
    const talentGrid = document.getElementById('talent-grid');
    if (talentGrid) {
        fetchAndDisplayTalent();
    }

    // Existing form submission logic can remain if script.js is used on other pages too
    const talentForm = document.getElementById('talent-form');
    if (talentForm) { /* existing talent form code */ }
    const employerForm = document.getElementById('employer-form');
    if (employerForm) { /* existing employer form code */ }
});

/**
 * Fetches talent data from the public API and displays it on the page.
 */
async function fetchAndDisplayTalent() {
    const talentGrid = document.getElementById('talent-grid');
    const loadingMessage = document.createElement('p');
    loadingMessage.textContent = 'Loading talent...';
    talentGrid.appendChild(loadingMessage);

    try {
        const response = await fetch('/api/public/talents');
        if (!response.ok) {
            throw new Error('Failed to fetch talent list.');
        }
        const talents = await response.json();

        // Clear loading message
        talentGrid.innerHTML = '';

        if (talents.length === 0) {
            talentGrid.innerHTML = '<p>No talent found at the moment. Please check back later!</p>';
            return;
        }

        talents.forEach(talent => {
            const card = createTalentCard(talent);
            talentGrid.appendChild(card);
        });

    } catch (error) {
        console.error('Error fetching talent:', error);
        talentGrid.innerHTML = '<p>Could not load talent. Please try refreshing the page.</p>';
    }
}

/**
 * Creates an HTML element for a single talent card.
 * @param {object} talent - The talent data object.
 * @returns {HTMLElement} The created card element.
 */
function createTalentCard(talent) {
    const card = document.createElement('div');
    card.className = 'talent-card'; // Make sure you have this class in style.css

    // Sanitize input to prevent XSS
    const sanitize = str => (str || '').toString().replace(/[&<>"'/]/g, '');

    const name = sanitize(talent.email.split('@')[0]);
    const city = sanitize(talent.city) || 'City not available';
    const description = (sanitize(talent.description) || 'No description.').substring(0, 100) + '...';

    card.innerHTML = `
        <img src="https://via.placeholder.com/150/007bff/ffffff?text=${name.charAt(0).toUpperCase()}" alt="${name}">
        <h3>${name}</h3>
        <p class="location">${city}</p>
        <p>${description}</p>
        <a href="/talent-profile.html?uid=${talent.uid}" class="btn">View Profile</a>
    `;
    return card;
}
