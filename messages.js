const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const MESSAGES_FILE = path.join(__dirname, 'messages.json');

async function readMessages() {
    try {
        const data = await fs.readFile(MESSAGES_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        if (err.code === 'ENOENT') {
            await fs.writeFile(MESSAGES_FILE, '[]');
            return [];
        }
        throw err;
    }
}

async function writeMessages(messages) {
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

// Default daily limits per tier
const TIER_LIMITS = {
    Iron: 10,
    Bronze: 10,
    Silver: 10,
    Gold: 10,
    Platinum: 10,
    Diamond: 10,
    Admin: 100
};

// Send a message
router.post('/send', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { toID, content } = req.body;
        const fromID = req.session.user.id;
        const tier = req.session.user.tier || 'Iron';

        if (!toID || !content) {
            return res.status(400).json({ error: 'Recipient and content required' });
        }

        const messages = await readMessages();
        const today = new Date().toISOString().split('T')[0];
        const sentToday = messages.filter(m => m.fromID === fromID && m.timestamp.startsWith(today)).length;

        const limit = TIER_LIMITS[tier] || 10;
        if (sentToday >= limit) {
            return res.status(403).json({ error: `Daily limit of ${limit} messages reached` });
        }

        const message = {
            fromID,
            toID,
            content,
            timestamp: new Date().toISOString()
        };

        messages.push(message);
        await writeMessages(messages);

        res.json({ message: 'Message sent', data: message });
    } catch (err) {
        console.error('Message send error:', err);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Get conversation between current user and another user
router.get('/conversation/:userID', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const otherID = req.params.userID;
        const userID = req.session.user.id;

        const messages = await readMessages();
        const convo = messages.filter(
            m => (m.fromID === userID && m.toID === otherID) || (m.fromID === otherID && m.toID === userID)
        );

        res.json({ messages: convo });
    } catch (err) {
        console.error('Conversation fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

module.exports = router;

