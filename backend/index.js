const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'apnamart_secret_key_12345';

// Twilio Config
let client;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}
const TWILIO_VERIFY_SID = process.env.TWILIO_VERIFY_SID;

app.use(cors());
app.use(express.json());

// Helper function to read DB
const readDB = () => {
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
};

// Helper function to write DB
const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
};

// Middleware to authenticate
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Routes

// Mock OTP Storage for testing
const mockOtps = {};

// 1. Send OTP
app.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ message: 'Phone number is required' });
  }

  // Fallback to Mock OTP if Twilio credentials are not provided
  if (!client) {
    console.log(`\n========================================`);
    console.log(`🔧 MOCK OTP GENERATED FOR ${phone}`);
    console.log(`👉 Your OTP is: 123456`);
    console.log(`========================================\n`);
    
    mockOtps[phone] = '123456';
    return res.json({ message: 'Mock OTP generated (use 123456)', status: 'pending' });
  }

  try {
    const verification = await client.verify.v2.services(TWILIO_VERIFY_SID)
      .verifications
      .create({ to: phone, channel: 'sms' });
    
    res.json({ message: 'OTP sent successfully', status: verification.status });
  } catch (error) {
    console.error('Twilio Send Error:', error);
    res.status(500).json({ message: 'Failed to send OTP', error: error.message });
  }
});

// 2. Verify OTP
app.post('/verify-otp', async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) {
    return res.status(400).json({ message: 'Phone number and OTP are required' });
  }

  try {
    let isApproved = false;

    // Check if we are using Mock OTP
    if (!client) {
      isApproved = (mockOtps[phone] === otp);
    } else {
      const verificationCheck = await client.verify.v2.services(TWILIO_VERIFY_SID)
        .verificationChecks
        .create({ to: phone, code: otp });
      isApproved = (verificationCheck.status === 'approved');
    }

    if (isApproved) {
      const db = readDB();
      let user = db.users.find(u => u.phone === phone);

      if (!user) {
        // Register new user
        user = {
          id: Date.now().toString(),
          phone
        };
        db.users.push(user);
        db.carts[user.id] = [];
        writeDB(db);
      }

      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1d' });
      res.json({ message: 'Login successful', token, phone: user.phone });
    } else {
      res.status(400).json({ message: 'Invalid OTP' });
    }
  } catch (error) {
    console.error('Twilio Verify Error:', error);
    res.status(500).json({ message: 'Failed to verify OTP', error: error.message });
  }
});

// 2.5 Staff Login (Admin / Delivery)
app.post('/login-staff', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  
  // plain text password comparison for sample credentials
  const staffMember = db.staff?.find(s => s.email === email && s.password === password);
  
  if (!staffMember) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ id: staffMember.id, role: staffMember.role }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ 
    message: 'Login successful', 
    token, 
    role: staffMember.role,
    name: staffMember.name 
  });
});

// 3. Get Products
app.get('/products', (req, res) => {
  const { search, category } = req.query;
  const db = readDB();
  let products = db.products;

  if (search) {
    products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  }
  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  res.json(products);
});

// 4. Get Product by ID
app.get('/products/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

// 5. Get Cart
app.get('/cart', authenticate, (req, res) => {
  const db = readDB();
  const cart = db.carts[req.userId] || [];
  
  // Populate cart with product details
  const populatedCart = cart.map(item => {
    const product = db.products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product != null); // Remove if product doesn't exist

  const totalPrice = populatedCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  res.json({ items: populatedCart, totalPrice });
});

// 6. Update Cart (Add/Remove)
app.post('/cart', authenticate, (req, res) => {
  const { productId, quantity } = req.body; // quantity can be 0 to remove
  
  if (!productId || typeof quantity !== 'number') {
    return res.status(400).json({ message: 'Invalid product or quantity' });
  }

  const db = readDB();
  if (!db.products.find(p => p.id === productId)) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (!db.carts[req.userId]) {
    db.carts[req.userId] = [];
  }

  const cart = db.carts[req.userId];
  const itemIndex = cart.findIndex(item => item.productId === productId);

  if (itemIndex > -1) {
    if (quantity <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = quantity;
    }
  } else {
    if (quantity > 0) {
      cart.push({ productId, quantity });
    }
  }

  writeDB(db);
  res.json({ message: 'Cart updated successfully' });
});

// 7. Checkout (Create Order & Clear cart)
app.post('/checkout', authenticate, (req, res) => {
  const db = readDB();
  const cart = db.carts[req.userId] || [];
  
  if (cart.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  // Calculate total and populate items
  let totalPrice = 0;
  const orderItems = cart.map(item => {
    const product = db.products.find(p => p.id === item.productId);
    if (product) {
      totalPrice += product.price * item.quantity;
      return { ...item, product };
    }
    return item;
  });

  const newOrder = {
    id: `ORD-${Date.now()}`,
    userId: req.userId,
    items: orderItems,
    totalPrice: totalPrice + 5, // Adding 5 handling charge like UI
    status: 'placed',
    date: new Date().toISOString()
  };

  if (!db.orders) db.orders = [];
  db.orders.push(newOrder);

  // Clear cart
  db.carts[req.userId] = [];
  writeDB(db);
  
  res.json({ message: 'Order placed successfully', orderId: newOrder.id });
});

// 8. Admin / Delivery Endpoints
app.get('/orders', authenticate, (req, res) => {
  const db = readDB();
  // Decode token again to check role (authenticate middleware sets req.userId)
  const token = req.headers.authorization.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  
  if (decoded.role === 'admin' || decoded.role === 'delivery') {
    return res.json(db.orders || []);
  }
  
  return res.status(403).json({ message: 'Forbidden' });
});

app.put('/orders/:id/status', authenticate, (req, res) => {
  const { status } = req.body;
  const db = readDB();
  
  const token = req.headers.authorization.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  
  if (decoded.role !== 'admin' && decoded.role !== 'delivery') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const order = db.orders?.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  order.status = status;
  writeDB(db);
  res.json({ message: 'Order status updated', order });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
