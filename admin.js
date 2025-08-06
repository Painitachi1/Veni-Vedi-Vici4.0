const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const router = express.Router();

const USERS_PATH = path.join(__dirname, '..', 'users.json');
const NOTIFICATIONS_PATH = path.join(__dirname, '..', 'data', 'notifications.json');
const LOG_PATH = path.join(__dirname, '..', 'admin_logs.json');

async function readUsers(){
  const data = await fs.readFile(USERS_PATH, 'utf8');
  return JSON.parse(data);
}

async function writeUsers(users){
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2));
}

async function logAction(admin, action, details){
  let logs = [];
  try {
    const data = await fs.readFile(LOG_PATH, 'utf8');
    logs = JSON.parse(data);
  } catch{}
  logs.push({timestamp: new Date().toISOString(), admin: admin.username, action, details});
  await fs.writeFile(LOG_PATH, JSON.stringify(logs, null, 2));
}

function requireAdmin(req, res, next){
  if(!req.session || !req.session.user || req.session.user.tier !== 'Admin'){
    return res.status(403).json({error: 'Unauthorized'});
  }
  next();
}

router.get('/users', requireAdmin, async (req, res) => {
  const users = await readUsers();
  const list = Object.values(users).map(u => ({id: u.id, username: u.username, tier: u.tier, balance: u.balance}));
  res.json(list);
});

router.post('/update-tier', requireAdmin, async (req, res) => {
  const { userId, tier } = req.body;
  const users = await readUsers();
  if(!users[userId]) return res.status(404).json({error:'User not found'});
  users[userId].tier = tier;
  await writeUsers(users);
  await logAction(req.session.user, 'update-tier', {userId, tier});
  res.json({message:'Tier updated'});
});

router.post('/edit-balance', requireAdmin, async (req, res) => {
  const { userId, balance } = req.body;
  const users = await readUsers();
  if(!users[userId]) return res.status(404).json({error:'User not found'});
  users[userId].balance = balance;
  await writeUsers(users);
  await logAction(req.session.user, 'edit-balance', {userId, balance});
  res.json({message:'Balance updated'});
});

router.post('/reset-password', requireAdmin, async (req, res) => {
  const { userId, newPassword } = req.body;
  const users = await readUsers();
  if(!users[userId]) return res.status(404).json({error:'User not found'});
  const hash = await bcrypt.hash(newPassword, 8);
  users[userId].password = hash;
  await writeUsers(users);
  await logAction(req.session.user, 'reset-password', {userId});
  res.json({message:'Password reset'});
});

router.post('/notify-user', requireAdmin, async (req, res) => {
  const { userId, message } = req.body;
  let notifs = {};
  try {
    const data = await fs.readFile(NOTIFICATIONS_PATH, 'utf8');
    notifs = JSON.parse(data);
  } catch{}
  if(!notifs[userId]) notifs[userId] = [];
  const entry = { message, date: new Date().toISOString() };
  notifs[userId].push(entry);
  await fs.writeFile(NOTIFICATIONS_PATH, JSON.stringify(notifs, null, 2));
  await logAction(req.session.user, 'notify-user', {userId});
  res.json({message:'Notification sent'});
});

router.post('/force-logout', requireAdmin, async (req, res) => {
  const { userId } = req.body;
  await logAction(req.session.user, 'force-logout', {userId});
  res.json({message:'Logout forced'});
});

router.get('/analytics', requireAdmin, async (req, res) => {
  const users = await readUsers();
  const orders = JSON.parse(await fs.readFile(path.join(__dirname, '..', 'orders.json')));
  const usersByTier = {};
  let totalBalance = 0;
  let totalTransactions = 0;
  Object.values(users).forEach(u => {
    usersByTier[u.tier] = (usersByTier[u.tier] || 0) + 1;
    totalBalance += u.balance || 0;
    totalTransactions += (u.transactions ? u.transactions.length : 0);
  });
  const totalOrders = orders.length;
  const mostActiveUsers = Object.values(users)
    .map(u => ({username: u.username, transactions: (u.transactions ? u.transactions.length : 0)}))
    .sort((a,b) => b.transactions - a.transactions)
    .slice(0,5);
  res.json({ usersByTier, totalBalance, totalTransactions, totalOrders, mostActiveUsers });
});

module.exports = router;