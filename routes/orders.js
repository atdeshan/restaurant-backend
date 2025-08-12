import express from 'express';
import Order from '../models/order.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Public: create order (customer tablet)
router.post('/', async (req, res) => {
  try {
    const { tableNumber, items } = req.body;
    if (!tableNumber || !items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'tableNumber and items[] required' });
    }

    // calculate total
    const total = items.reduce((acc, it) => acc + ((it.price || 0) * (it.quantity || 1)), 0);

    const order = new Order({ tableNumber, items, total });
    await order.save();

    // Emit newOrder to admin dashboards via socket.io
    const io = req.app.locals.io;
    if (io) io.emit('newOrder', order);

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected: get all orders (admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected: update order status or patch (admin)
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body; // e.g. { status: 'Preparing' }
    const order = await Order.findByIdAndUpdate(id, update, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Emit orderUpdated (so admin UIs and optionally customer UIs can update)
    const io = req.app.locals.io;
    if (io) io.emit('orderUpdated', order);

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
