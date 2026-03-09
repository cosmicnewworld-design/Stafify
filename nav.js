
function loadNav() {
    const navContainer = document.getElementById('nav-container');
    const navHTML = `
        <header>
            <div class="nav-container">
                 <div class="logo">
                    <a href="/">Hunar Hub</a>
                </div>
                <nav id="main-nav">
                    <!-- Dynamically populated links will go here -->
                </nav>
            </div>
        </header>
    `;
    navContainer.innerHTML = navHTML;
    updateNavLinks(); // Call the function to set the links
}

function updateNavLinks() {
    const nav = document.getElementById('main-nav');
    const token = localStorage.getItem('firebaseIdToken');
    const userType = localStorage.getItem('userType');

    let links = '<a href="/discover.html">Discover Talents</a>';

    if (token) {
        // Common links for all logged-in users
        links += '<a href="/messages.html">My Messages</a>';

        // Role-specific dashboard links
        if (userType === 'talent') {
            links += '<a href="/talent-dashboard.html">My Dashboard</a>';
        } else if (userType === 'employer') {
            links += '<a href="/employer-dashboard.html">My Dashboard</a>';
        }
        
        // Logout link
        links += '<a href="#" id="logout-btn">Logout</a>';
    } else {
        // Links for logged-out users
        links += '<a href="/login.html">Login</a>';
        links += '<a href="/register.html" class="btn">Register</a>';
    }

    nav.innerHTML = links;

    // Add event listener for the logout button if it exists
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Clear local storage
            localStorage.removeItem('firebaseIdToken');
            localStorage.removeItem('firebaseUid');
            localStorage.removeItem('userType');
            // Redirect to home
            window.location.href = '/';
        });
    }
}

// Load the navigation bar as soon as the script is executed
loadNav();
