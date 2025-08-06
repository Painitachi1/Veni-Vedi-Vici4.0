const express = require('express');
const crypto = require('crypto');
const router = express.Router();

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// ===== Signup =====
router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Read existing users
        const users = await req.userDB.read();

        // Limit to 10 users
        if (Object.keys(users).length >= 10) {
            return res.status(400).json({ error: '❌ User limit reached' });
        }

        // Check if username already exists
        if (Object.values(users).find(u => u.username === username)) {
            return res.status(400).json({ error: '❌ Username already exists' });
        }

        // Generate unique ID
        const userId = Date.now().toString();

        // Create new user
        const newUser = {
            [userId]: {
                id: userId,
                username,
                password: hashPassword(password),
                balance: 0,
                tier: "Iron",
                transactions: []
            }
        };

        // Merge new user with existing users
        const updatedUsers = { ...users, ...newUser };

        // Write updated users back to DB
        await req.userDB.write(updatedUsers);

        // Set session
        req.session.user = newUser[userId];
        
        res.redirect('/dashboard.html');
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Signup failed' });
    }
});

// ===== Login =====
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Read users
        const users = await req.userDB.read();
        
        // Find user
        const userEntry = Object.entries(users).find(([_, u]) => u.username === username);
        
        if (!userEntry) {
            return res.status(400).json({ error: '❌ Invalid username or password' });
        }

        const user = userEntry[1];

        // Verify password
        if (hashPassword(password) !== user.password) {
            return res.status(400).json({ error: '❌ Invalid username or password' });
        }

        // Set session
        req.session.user = user;
        
        res.redirect('/dashboard.html');
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// ===== Logout =====
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/login.html');
    });
});

// ===== Get User Profile =====
router.get('/profile', async (req, res) => {
    try {
        // Ensure user is logged in