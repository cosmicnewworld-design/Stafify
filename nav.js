
const navContainer = document.getElementById('nav-container');

const navbar = `
    <style>
        /* --- Notification Styles --- */
        .notifications {
            position: relative;
            display: inline-block;
        }
        #notif-bell {
            font-size: 1.5rem;
            cursor: pointer;
            color: #fff; /* Bell icon color */
        }
        #notif-count {
            position: absolute;
            top: -5px;
            right: -8px;
            background: red;
            color: white;
            border-radius: 50%;
            padding: 2px 6px;
            font-size: 0.75rem;
            font-weight: bold;
            display: none; /* Hidden by default */
        }
        .notif-dropdown {
            display: none; /* Hidden by default */
            position: absolute;
            right: 0;
            top: 40px;
            background-color: white;
            border: 1px solid #ccc;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
            width: 300px;
            z-index: 1001;
            color: #333;
        }
        .notif-header { padding: 0.75rem 1rem; font-weight: bold; border-bottom: 1px solid #eee; }
        .notif-item { padding: 0.75rem 1rem; border-bottom: 1px solid #eee; font-size: 0.9rem; }
        .notif-item:last-child { border-bottom: none; }
        .notif-item a { text-decoration: none; color: #007bff; }
        #logout-btn { cursor: pointer; }
    </style>

    <header>
        <div class="container">
            <a href="index.html" class="logo">Hunar Hub</a>
            <nav>
                <ul id="nav-links">
                    <li><a href="index.html">Home</a></li>
                    <li><a href="skill-hub.html">Find Talent</a></li>
                    <li><a href="talent-dashboard.html">Dashboard</a></li>
                    <li><a href="chat.html">Messages</a></li>
                    <li><a href="about.html">About</a></li>
                    
                    <!-- Notifications Bell -->
                    <li class="notifications">
                        <span id="notif-bell">🔔</span>
                        <span id="notif-count"></span>
                        <div class="notif-dropdown" id="notif-dropdown">
                           <div class="notif-header">Notifications</div>
                           <div id="notif-list">
                                <!-- Notifications will be injected here by JS -->
                           </div>
                        </div>
                    </li>

                    <!-- Auth links will be dynamically added here -->
                </ul>
            </nav>
        </div>
    </header>
`;

navContainer.innerHTML = navbar;

// --- Add notification logic after inserting the navbar --- 

const notifBell = document.getElementById('notif-bell');
const notifDropdown = document.getElementById('notif-dropdown');
const notifCount = document.getElementById('notif-count');
const notifList = document.getElementById('notif-list');
const navLinks = document.getElementById('nav-links');

// Check login status
const userEmail = localStorage.getItem('userEmail');
const userType = localStorage.getItem('userType');

if (userEmail && userType) {
    // User is logged in
    navLinks.innerHTML += `
        <li><span style="color: #fff; padding: 0 1rem;">Welcome, ${userEmail}</span></li>
        <li><a href="#" id="logout-btn" class="auth-link">Logout</a></li>
    `;

    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userType');
        window.location.href = '/login.html';
    });

} else {
    // User is not logged in
    navLinks.innerHTML += `
        <li><a href="login.html" class="auth-link">Login</a></li>
        <li><a href="register.html" class="auth-link">Register</a></li>
    `;
}

// Mock Notifications Data
const mockNotifications = [
    { text: "You have a new booking request from Rohan M.", link: "/talent-dashboard.html" },
    { text: "Priya S. sent you a new message.", link: "/chat.html" }
];

const renderNotifications = () => {
    if (mockNotifications.length > 0) {
        notifCount.textContent = mockNotifications.length;
        notifCount.style.display = 'block';
        notifList.innerHTML = mockNotifications.map(notif => 
            `<div class="notif-item">${notif.text} <a href="${notif.link}">View</a></div>`
        ).join('');
    } else {
        notifCount.style.display = 'none';
        notifList.innerHTML = '<div class="notif-item">No new notifications.</div>';
    }
};

notifBell.addEventListener('click', (event) => {
    event.stopPropagation(); // Prevents the window click listener from firing immediately
    notifDropdown.style.display = notifDropdown.style.display === 'block' ? 'none' : 'block';
});

// Hide dropdown if clicked outside
window.addEventListener('click', (event) => {
    if (!notifBell.contains(event.target) && !notifDropdown.contains(event.target)) {
        notifDropdown.style.display = 'none';
    }
});

// Initial render
renderNotifications();
