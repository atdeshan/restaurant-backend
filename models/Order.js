import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 },
  notes: { type: String, default: '' }
});

const OrderSchema = new mongoose.Schema({
  tableNumber: { type: String, required: true },
  items: { type: [ItemSchema], default: [] },
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Ready', 'Served', 'Cancelled'],
    default: 'Pending'
  },
  total: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Order', OrderSchema);
