const express = require('express');
const router = express.Router();

// ===== Currency Conversion Rates (Simulation) =====
const CONVERSION_RATES = {
    XAF: 0.00163,  // 1000 XAF ≈ $1.63
    NGN: 0.00062,  // 1000 NGN ≈ $0.62
    KES: 0.0071,   // 100 KES ≈ $0.71
    AED: 0.27,     // 1 AED ≈ $0.27
    USD: 1
};

// ===== Helper Functions =====
function getConversionRate(currency) {
    return CONVERSION_RATES[currency.toUpperCase()] || 1;
}

// ===== 1️⃣ Deposit Funds =====
router.post('/deposit', async (req, res) => {
    try {
        const { amount, currency } = req.body;
        const userID = req.session.user.id;

        // Validate input
        const depositAmount = parseFloat(amount || 0);
        if (depositAmount <= 0) {
            return res.status(400).json({ error: '❌ Invalid amount' });
        }

        // Read current users
        const users = await req.userDB.read();
        const user = users[userID];

        if (!user) {
            return res.status(404).json({ error: '❌ User not found' });
        }

        // Convert to USD
        const rate = getConversionRate(currency);
        const usdAmount = depositAmount * rate;

        // Update user balance
        user.balance = (user.balance || 0) + usdAmount;

        // Prepare transaction
        const transaction = {
            type: "Deposit",
            userID,
            localAmount: `${depositAmount} ${currency}`,
            usdAmount,
            date: new Date().toISOString()
        };

        // Update user's transactions
        user.transactions = user.transactions || [];
        user.transactions.push(transaction);

        // Write updated users back to DB
        await req.userDB.write({
            ...users,
            [userID]: user
        });

        res.json({
            message: `✅ Deposit successful!`,
            localAmount: `${depositAmount} ${currency}`,
            usdAmount: `$${usdAmount.toFixed(2)}`,
            newBalance: user.balance.toFixed(2)
        });
    } catch (error) {
        console.error('Deposit error:', error);
        res.status(500).json({ error: 'Deposit failed' });
    }
});

// ===== 2️⃣ Transfer Funds by User ID =====
router.post('/transfer', async (req, res) => {
    try {
        const { toID, amount } = req.body;
        const fromID = req.session.user.id;
        const transferAmount = parseFloat(amount || 0);

        // Validate transfer
        if (fromID === toID) {
            return res.status(400).json({ error: "❌ Cannot transfer to yourself" });
        }
        if (transferAmount <= 0) {
            return res.status(400).json({ error: "❌ Invalid transfer amount" });
        }

        // Read current users
        const users = await req.userDB.read();
        const sender = users[fromID];
        const recipient = users[toID];

        // Validate users
        if (!sender || !recipient) {
            return res.status(404).json({ error: "❌ Sender or recipient not found" });
        }
        if ((sender.balance || 0) < transferAmount) {
            return res.status(400).json({ error: "❌ Insufficient funds" });
        }

        // Update balances
        sender.balance = (sender.balance || 0) - transferAmount;
        recipient.balance = (recipient.balance || 0) + transferAmount;

        // Prepare transactions
        const now = new Date().toISOString();
        const senderTransaction = {
            type: "Transfer Sent",
            toID,
            amount: transferAmount,
            date: now
        };
        const recipientTransaction = {
            type: "Transfer Received",
            fromID,
            amount: transferAmount,
            date: now
        };

            // Update transactions
            sender.transactions = sender.transactions || [];
            recipient.transactions = recipient.transactions || [];
            sender.transactions.push(senderTransaction);
            recipient.transactions.push(recipientTransaction);
    
            // Write updated users back to DB
            await req.userDB.write({
                ...users,
                [fromID]: sender,
                [toID]: recipient
            });
    
            res.json({
                message: `✅ Transfer of $${transferAmount.toFixed(2)} completed`,
                newBalance: sender.balance.toFixed(2)
            });
        } catch (error) {
            console.error('Transfer error:', error);
            res.status(500).json({ error: 'Transfer failed' });
        }
    });
    
    // ===== 3️⃣ Currency Conversion (Local → USD) =====
    router.get('/convert', (req, res) => {␊
        const { amount, currency } = req.query;
        const value = parseFloat(amount || 0);
    
        if (value <= 0) {
            return res.status(400).json({ error: '❌ Invalid amount' });
        }
    
        const rate = getConversionRate(currency);
        const usdAmount = value * rate;
    
        res.json({
            local: `${amount} ${currency}`,
            usd: `$${usdAmount.toFixed(2)}`,
            rate
        });
    });
    
    // ===== 4️⃣ Verify Recipient by ID =====
    router.get('/verify-recipient', async (req, res) => {
        try {
            const { userID } = req.query;
            const users = await req.userDB.read();
            const recipient = users[userID];
    
            if (!recipient) {
                return res.status(404).json({ error: '❌ User not found' });
            }
    
            res.json({ username: recipient.username });
        } catch (error) {
            console.error('Verify recipient error:', error);
            res.status(500).json({ error: 'Could not verify recipient' });
        }
    });
    
    // ===== 5️⃣ Get Wallet Balance =====
    router.get('/balance', async (req, res) => {
        try {
            const userID = req.session.user.id;
            const users = await req.userDB.read();
            const user = users[userID];
    
            if (!user) {
                return res.status(404).json({ error: '❌ User not found' });
            }
    
            res.json({
                balance: (user.balance || 0).toFixed(2),
                tier: user.tier || 'Iron',
                transactions: user.transactions || []
            });
        } catch (error) {
            console.error('Balance fetch error:', error);
            res.status(500).json({ error: 'Could not fetch balance' });
        }
    });
    
    module.exports = router;