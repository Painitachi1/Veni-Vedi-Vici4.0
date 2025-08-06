// server.js
const express = require('express');
const session = require('express-session');
const fs = require('fs').promises;
const path = require('path');
const bodyParser = require('body-parser');
const app = express();

const PORT = 3000;

// ===== Middleware =====
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
    secret: 'VVVSecretKey',
    resave: false,
    saveUninitialized: true,
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// ===== Simple Page Protection =====
function authRequired(req, res, next) {
    if (req.session && req.session.user) {
        next();
    } else {
        res.redirect('/login.html'); // redirect if not logged in
    }
}

// ===== Routes =====
// ===== Routes =====
const authRoutes = require('./auth');
const walletRoutes = require('./wallet');
const adminRoutes = require('./admin');
const orderRoutes = require('./orders');
const messageRoutes = require('./messages');

app.use('/auth', authRoutes);
app.use('/wallet', walletRoutes);
app.use('/admin', adminRoutes);
app.use('/orders', orderRoutes);
app.use('/messages', messageRoutes);

// Example of protecting dashboard
app.get('/dashboard.html', authRequired, (req, res) => {
    res.sendFile(path.join(__dirname, 'public/dashboard.html'));
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`VVV Backend running at http://localhost:${PORT}`);
});

}

// ===== Routes =====
const authRoutes = require('./routes/auth');
const walletRoutes = require('./routes/wallet');
const adminRoutes = require('./routes/admin');
const orderRoutes = require('./routes/orders');

app.use('/auth', authRoutes);
app.use('/wallet', walletRoutes);
app.use('/admin', adminRoutes);
app.use('/orders', orderRoutes);

// Example of protecting dashboard
app.get('/dashboard.html', authRequired, (req, res) => {
    res.sendFile(path.join(__dirname, 'public/dashboard.html'));
});

// Protect admin page
app.get('/admin.html', authRequired, (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.redirect('/dashboard.html');
    }
    res.sendFile(path.join(__dirname, 'public/admin.html'));
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`VVV Backend running at http://localhost:${PORT}`);
});