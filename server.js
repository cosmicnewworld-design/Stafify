
const express = require('express');
const path = require('path');
const admin = require('firebase-admin');
const app = express();
const PORT = process.env.PORT || 3001;

// --- Firebase Initialization ---
let db;
try {
    const serviceAccount = require('./serviceAccountKey.json');
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    db = admin.firestore();
    console.log('Firebase connected successfully!');
} catch (error) { console.error('Firebase initialization failed.', error); }

// --- Auth Middleware ---
const authenticateToken = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.sendStatus(401);
    try {
        req.user = await admin.auth().verifyIdToken(token);
        next();
    } catch (error) { res.status(403).send({ message: "Invalid or expired token." }); }
};

app.use(express.json());
app.use(express.static(__dirname));

// === EXISTING API ENDPOINTS (Users, Bookings, Reviews) ===
// ... (all previous endpoints remain here)

// === MESSAGING API ENDPOINTS ===

// Start a new conversation or get an existing one
app.post('/api/conversations', authenticateToken, async (req, res) => {
    const { recipientUid } = req.body;
    const senderUid = req.user.uid;
    if (!recipientUid) return res.status(400).send({ message: 'Recipient UID is required.' });

    const participants = [senderUid, recipientUid].sort(); // Sort to ensure consistent ID
    const conversationId = participants.join('_');
    
    const conversationRef = db.collection('conversations').doc(conversationId);
    const doc = await conversationRef.get();

    if (!doc.exists) {
        await conversationRef.set({
            participants,
            createdAt: new Date().toISOString(),
            lastUpdatedAt: new Date().toISOString(),
        });
    }
    res.status(200).send({ conversationId });
});

// Get all conversations for the current user
app.get('/api/conversations', authenticateToken, async (req, res) => {
    const userUid = req.user.uid;
    const snapshot = await db.collection('conversations').where('participants', 'array-contains', userUid).get();
    
    const conversations = await Promise.all(snapshot.docs.map(async doc => {
        const data = doc.data();
        const otherParticipantUid = data.participants.find(p => p !== userUid);
        const userDoc = await db.collection('users').doc(otherParticipantUid).get();
        const otherUserName = userDoc.exists ? userDoc.data().email.split('@')[0] : "Unknown User";

        return {
            id: doc.id,
            otherUser: { uid: otherParticipantUid, name: otherUserName },
            lastUpdatedAt: data.lastUpdatedAt
        };
    }));
    
    res.status(200).json(conversations.sort((a, b) => new Date(b.lastUpdatedAt) - new Date(a.lastUpdatedAt)));
});

// Get all messages for a specific conversation
app.get('/api/conversations/:id/messages', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const userUid = req.user.uid;

    const conversationRef = db.collection('conversations').doc(id);
    const doc = await conversationRef.get();

    if (!doc.exists || !doc.data().participants.includes(userUid)) {
        return res.status(403).send({ message: "You are not part of this conversation." });
    }

    const messagesSnapshot = await conversationRef.collection('messages').orderBy('timestamp', 'asc').get();
    const messages = messagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(messages);
});

// Send a new message in a conversation
app.post('/api/conversations/:id/messages', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    const userUid = req.user.uid;

    const conversationRef = db.collection('conversations').doc(id);
    const doc = await conversationRef.get();

    if (!doc.exists || !doc.data().participants.includes(userUid)) {
        return res.status(403).send({ message: "You are not part of this conversation." });
    }

    const message = { text, senderUid: userUid, timestamp: new Date().toISOString() };
    await conversationRef.collection('messages').add(message);
    await conversationRef.update({ lastUpdatedAt: new Date().toISOString() });

    res.status(201).send({ message: "Message sent" });
});


app.get('/*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
