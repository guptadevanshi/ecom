require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const { Product, CartItem } = require('./models');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mock_ecom';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => { console.error('MongoDB connection error:', err.message); process.exit(1); });

async function seedProducts() {
  const cnt = await Product.countDocuments();
  if (cnt === 0) {
    const items = [
      { name: 'Wireless Headphones', price: 49.99 },
      { name: 'Bluetooth Speaker', price: 29.99 },
      { name: 'USB-C Charger', price: 14.99 },
      { name: 'Smart Watch', price: 99.99 },
      { name: 'Portable SSD 512GB', price: 79.99 },
      { name: 'Gaming Mouse', price: 39.99 }
    ];
    await Product.insertMany(items);
    console.log('Seeded products');
  }
}
seedProducts().catch(e => console.warn('Seed failed', e.message));

app.get('/api/products', async (req, res) => {
  const products = await Product.find({}, 'name price').lean();
  res.json(products);
});

app.get('/api/cart', async (req, res) => {
  const items = await CartItem.find().populate('productId', 'name price').lean();
  let total = 0;
  const formatted = items.map(it => {
    const price = it.productId ? it.productId.price : 0;
    const name = it.productId ? it.productId.name : 'Unknown';
    const lineTotal = Number((price * it.qty).toFixed(2));
    total += lineTotal;
    return { id: it._id, productId: it.productId ? it.productId._id : null, name, price, qty: it.qty, lineTotal };
  });
  res.json({ items: formatted, total: Number(total.toFixed(2)) });
});

app.post('/api/cart', async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty) return res.status(400).json({ error: 'productId and qty required' });
  const existing = await CartItem.findOne({ productId });
  if (existing) {
    existing.qty += qty;
    await existing.save();
    return res.json({ id: existing._id, productId, qty: existing.qty });
  }
  const ci = await CartItem.create({ productId, qty });
  res.status(201).json({ id: ci._id, productId, qty: ci.qty });
});

app.delete('/api/cart/:id', async (req, res) => {
  const id = req.params.id;
  const r = await CartItem.deleteOne({ _id: id });
  if (r.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
});

app.patch('/api/cart/:id', async (req, res) => {
  const id = req.params.id;
  const { qty } = req.body;
  if (qty == null) return res.status(400).json({ error: 'qty required' });
  const updated = await CartItem.findByIdAndUpdate(id, { qty }, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ id: updated._id, qty: updated.qty });
});

app.post('/api/checkout', async (req, res) => {
  const { cartItems, name, email } = req.body;
  if (!Array.isArray(cartItems) || cartItems.length === 0) return res.status(400).json({ error: 'cartItems required' });
  const ids = cartItems.map(ci => ci.productId);
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const priceMap = {};
  products.forEach(p => priceMap[p._id] = { price: p.price, name: p.name });
  let total = 0;
  const detailed = cartItems.map(ci => {
    const p = priceMap[ci.productId] || { price: 0, name: 'Unknown' };
    const lineTotal = Number((p.price * ci.qty).toFixed(2));
    total += lineTotal;
    return { productId: ci.productId, name: p.name, qty: ci.qty, lineTotal };
  });
  const receipt = {
    id: 'rcpt_' + Date.now(),
    name: name || 'Guest',
    email: email || null,
    items: detailed,
    total: Number(total.toFixed(2)),
    timestamp: new Date().toISOString()
  };
  await CartItem.deleteMany({});
  res.json({ receipt });
});

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
