const express = require('express');
const router = express.Router();

// ===== 1️⃣ Place an Order =====
router.post('/place', async (req, res) => {
    try {
        const { productName, price } = req.body;
        const userID = req.session.user.id;

        // Validate input
        const productPrice = parseFloat(price || 0);
        if (productPrice <= 0) {
            return res.status(400).json({ error: '❌ Invalid product price' });
        }

        // Read current users
        const users = await req.userDB.read();
        const user = users[userID];

        if (!user) {
            return res.status(404).json({ error: '❌ User not found' });
        }

        // Check wallet balance
        if ((user.balance || 0) < productPrice) {
            return res.status(400).json({ error: '❌ Insufficient funds' });
        }

        // Deduct balance
        user.balance = (user.balance || 0) - productPrice;

        // Create order entry
        const order = {
            orderID: Date.now().toString(),
            userID,
            productName,
            price: productPrice,
            status: "Pending",
            date: new Date().toISOString()
        };

        // Update user's orders and transactions
        user.orders = user.orders || [];
        user.orders.push(order);

        // Update user's transactions
        user.transactions = user.transactions || [];
        user.transactions.push({
            type: "Order",
            productName,
            amount: productPrice,
            date: order.date
        });

        // Write updated users back to DB
        await req.userDB.write({
            ...users,
            [userID]: user
        });

        res.json({
            message: `✅ Order placed: ${productName} for $${productPrice.toFixed(2)}`,
            newBalance: user.balance.toFixed(2),
            orderID: order.orderID
        });
    } catch (error) {
        console.error('Order placement error:', error);
        res.status(500).json({ error: 'Order placement failed' });
    }
});

// ===== 2️⃣ View User Orders =====
router.get('/history', async (req, res) => {
    try {
        const userID = req.session.user.id;

        // Read current users
        const users = await req.userDB.read();
        const user = users[userID];

        if (!user) {
            return res.status(404).json({ error: '❌ User not found' });
        }

        // Return user's orders or empty array
        res.json({
            orders: user.orders || [],
            totalOrders: (user.orders || []).length
        });
    } catch (error) {
        console.error('Order history fetch error:', error);
        res.status(500).json({ error: 'Could not fetch order history' });
    }
});

// ===== 3️⃣ Admin: View All Orders (Optional) =====
router.get('/all', async (req, res) => {
    try {
        // Ensure only admin can access this route
        if (!req.session.user || req.session.user.role !== 'admin') {
            return res.status(403).json({ error: '❌ Access denied' });
        }

        // Read current users and collect all orders
        const users = await req.userDB.read();
        const allOrders = [];

        Object.values(users).forEach(user => {
            if (user.orders && user.orders.length) {
                allOrders.push(...user.orders);
            }
        });

        // Sort orders by date (most recent first)
        allOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json({
            orders: allOrders,
            totalOrders: allOrders.length
        });
    } catch (error) {
        console.error('All orders fetch error:', error);
        res.status(500).json({ error: 'Could not fetch all orders' });
    }
});

// ===== 4️⃣ Cancel Order =====
router.post('/cancel', async (req, res) => {
    try {
        const { orderID } = req.body;
        const userID = req.session.user.id;

        // Read current users
        const users = await req.userDB.read();
        const user = users[userID];

        if (!user) {
            return res.status(404).json({ error: '❌ User not found' });
        }

        // Find and validate order
        const orderIndex = (user.orders || []).findIndex(o => o.orderID === orderID);
        if (orderIndex === -1) {
            return res.status(404).json({ error: '❌ Order not found' });
        }

        const order = user.orders[orderIndex];

        // Only allow cancellation of pending orders
        if (order.status !== 'Pending') {
            return res.status(400).json({ error: '❌ Cannot cancel processed order' });
        }

        // Refund order amount
        user.balance = (user.balance || 0) + order.price;

        // Update order status
        user.orders[orderIndex].status = 'Cancelled';

        // Add refund transaction
        user.transactions = user.transactions || [];
        user.transactions.push({
            type: "Order Refund",
            productName: order.productName,
            amount: order.price,
            date: new Date().toISOString()
        });

        // Write updated users back to DB
        await req.userDB.write({
            ...users,
            [userID]: user
        });

        res.json({
            message: `✅ Order ${orderID} cancelled and refunded`,
            refundAmount: order.price.toFixed(2),
            newBalance: user.balance.toFixed(2)
        });
    } catch (error) {
        console.error('Order cancellation error:', error);
        res.status(500).json({ error: 'Order cancellation failed' });
    }
});

module.exports = router;
