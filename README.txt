VVV Backend - Offline E-commerce Simulation
This project is a fully offline simulation of the VVV e-commerce platform, built with Node.js and Express using JSON files as a mini-database.
It supports users, admin panel, wallet & orders simulation, and full backup/reset/restore features.

1️⃣ Features
User Side
Signup / Login / Logout

Wallet with persistent balance

Transfer funds simulation

Place orders simulation (deducts from wallet)

Session-protected pages (Dashboard, Wallet, Orders, etc.)

Admin Side
Login as admin@vvv.com / admin123

View all users with email, tier, role, and live wallet balance

Add new users

Delete users (except admin)

Reset user wallet balance (optional transaction clear)

View all orders and transactions

View & Export admin activity logs (auto-dated JSON)

Maintenance Tools
Automatic backups created before each reset

Reset simulation to clear all non-admin data

Restore any previous backup easily

One-click start and stop scripts for Windows

2️⃣ Folder Structure
pgsql
Copy
vvv-backend/
│
├── server.js                 # Main Node.js backend
├── package.json              # Dependencies
├── README.txt                # This file
│
├── public/                   # Your VVV frontend pages
│   └── (All HTML, CSS, JS from WiindsurfVVV2.0)
│
├── routes/                   # Backend routes
│   ├── auth.js               # Login, signup, logout
│   ├── wallet.js             # Transfer & wallet logic
│   ├── orders.js             # Order simulation
│   └── admin.js              # Admin actions & log export
│
├── data/                     # JSON mini-database
│   ├── users.json            # All users with balances
│   ├── transactions.json     # Wallet transactions
│   ├── orders.json           # Orders
│   └── admin_logs.json       # Admin activity logs
│
├── backups/                  # Auto backups on reset
│
├── reset-simulation.js       # Clears all non-admin data & backs up
├── restore-backup.js         # Restores a previous backup
├── start.bat                 # One-click start & auto open browser
└── stop-server.bat           # One-click stop Node.js server
3️⃣ Installation
Requirements
Node.js (v14 or later)

Windows (for start.bat / stop-server.bat)
(Linux/macOS users can run node server.js directly)

Steps
Extract vvv-backend.zip anywhere

Open folder in Command Prompt (or double-click start.bat)

Run:

bash
Copy
npm install
node server.js
Open http://localhost:3000 in your browser

4️⃣ Quick Login
Admin:

Email: admin@vvv.com

Password: admin123

Demo User:

Email: demo@vvv.com

Password: 123456

5️⃣ Maintenance Commands
Reset Simulation
Clears all non-admin users, orders, transactions, and logs

Creates a timestamped backup automatically

bash
Copy
node reset-simulation.js
Restore Backup
Lists available backups

Prompts to select one for restoration

bash
Copy
node restore-backup.js
6️⃣ One-Click Scripts
start.bat → Installs dependencies, starts server, opens browser

stop-server.bat → Stops Node.js server

7️⃣ Notes
All changes are permanent in JSON files until reset

Admin actions are logged in admin_logs.json

Backups are stored in backups/backup_YYYY-MM-DD_HH-MM-SS

Resetting the simulation preserves only the admin account