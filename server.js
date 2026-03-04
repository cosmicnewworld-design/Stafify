
const express = require('express');
const path = require('path');
const admin = require('firebase-admin'); // Added Firebase Admin
const app = express();
const PORT = process.env.PORT || 3001;

// --- Firebase Initialization ---
// IMPORTANT: You need to replace this with your actual Firebase service account key.
// 1. Go to your Firebase project console.
// 2. Navigate to Project Settings > Service accounts.
// 3. Click "Generate new private key".
// 4. A JSON file will be downloaded. Place it in your project folder.
// 5. Uncomment the code below and replace './serviceAccountKey.json' with the actual path to your key file.

try {
    const serviceAccount = require('./serviceAccountKey.json'); // Replace with your file path
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    const db = admin.firestore();
    console.log('Firebase connected successfully!');
} catch (error) {
    console.error('Firebase initialization failed:', error);
}


// In-memory user store (for demonstration purposes) - We will replace this later
const users = [];

// Middleware
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from the project root

// Explicitly serve index.html for the root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint for talent data
app.get('/api/talent', (req, res) => {
    const mockTalentData = [
        { id: 0, name: 'Ravi Kumar', category: 'Home Services', city: 'Delhi', description: 'Expert plumber with over 10 years of experience.' },
        { id: 1, name: 'Priya Sharma', category: 'Beauty & Wellness', city: 'Mumbai', description: 'Certified beautician specializing in bridal makeup.' },
        { id: 2, name: 'Amit Singh', category: 'Web Development', city: 'Bangalore', description: 'Full-stack developer with expertise in React and Node.js.' },
        { id: 3, name: 'Sunita Gupta', category: 'Content Writing', city: 'Kolkata', description: 'Creative content writer for blogs and websites.' },
        { id: 4, name: 'Vikas Roy', category: 'Graphic Design', city: 'Chennai', description: 'Logo and branding specialist for startups.' }
    ];
    res.json(mockTalentData);
});

// API endpoint for user registration
app.post('/api/register', (req, res) => {
    const { email, password, userType } = req.body;
    if (!email || !password || !userType) {
        return res.status(400).send({ message: 'Please provide email, password, and user type.' });
    }
    if (users.find(user => user.email === email)) {
        return res.status(400).send({ message: 'User with this email already exists.' });
    }
    const newUser = { id: users.length + 1, email, password, userType };
    users.push(newUser);
    console.log('Users:', users);
    res.status(201).send({ message: 'User registered successfully!' });
});

// API endpoint for user login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).send({ message: 'Please provide both email and password.' });
    }
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        res.status(200).send({ message: 'Login successful!', userType: user.userType });
    } else {
        res.status(401).send({ message: 'Invalid credentials.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Backend server is running at http://localhost:${PORT}`);
});
