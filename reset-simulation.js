const fs = require("fs");
const path = require("path");
const dataDir = path.join(__dirname, "data");
const backupDir = path.join(__dirname, "backups");

const filesToBackup = [
  "users.json",
  "transactions.json",
  "orders.json",
  "admin_logs.json"
];

// Step 1: Ensure backup folder exists
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir);
}

// Step 2: Create timestamped backup folder
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupFolder = path.join(backupDir, `backup_${timestamp}`);
fs.mkdirSync(backupFolder);

// Step 3: Backup current JSON files
filesToBackup.forEach(file => {
  const src = path.join(dataDir, file);
  const dest = path.join(backupFolder, file);
  fs.copyFileSync(src, dest);
});

console.log(`✅ Backup created at: backups/backup_${timestamp}`);

// Step 4: Reset JSON files
// Keep only admin in users.json
const adminUser = {
  id: "1001",
  username: "admin",
  email: "admin@vvv.com",
  password: "$2a$08$1yZtHk0gJ6U9EjkLeFblOeJrEIbZnXbI2QpF.n4nAfT1Hu8hgn31G",
  balance: 0,
  tier: "Admin",
  role: "admin",
  transactions: [],
  orders: []
};

const usersData = { [adminUser.id]: adminUser };

fs.writeFileSync(
  path.join(dataDir, "users.json"),
  JSON.stringify(usersData, null, 2)
);
fs.writeFileSync(path.join(dataDir, "transactions.json"), "[]");
fs.writeFileSync(path.join(dataDir, "orders.json"), "[]");
fs.writeFileSync(path.join(dataDir, "admin_logs.json"), "[]");

console.log("✅ Simulation reset complete. Admin account preserved.");