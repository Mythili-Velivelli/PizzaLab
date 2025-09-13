const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config(); 
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Simplified User Schema - No email verification needed
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  resetPasswordToken: String,
});

// Pizza Varieties Schema
const pizzaVarietySchema = new mongoose.Schema({
  name: String,
  description: String,
  basePrice: Number,
  image: String,
});

// Inventory Schema
const inventorySchema = new mongoose.Schema({
  pizzaBases: [{ name: String, quantity: Number, threshold: { type: Number, default: 20 } }],
  sauces: [{ name: String, quantity: Number, threshold: { type: Number, default: 20 } }],
  cheeses: [{ name: String, quantity: Number, threshold: { type: Number, default: 20 } }],
  veggies: [{ name: String, quantity: Number, threshold: { type: Number, default: 20 } }],
  meats: [{ name: String, quantity: Number, threshold: { type: Number, default: 20 } }],
});

// Order Schema
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    pizzaBase: String,
    sauce: String,
    cheese: String,
    veggies: [String],
    meat: String,
    price: Number,
  }],
  totalAmount: Number,
  status: { type: String, enum: ['Order Received', 'In Kitchen', 'Sent to Delivery'], default: 'Order Received' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const PizzaVariety = mongoose.model('PizzaVariety', pizzaVarietySchema);
const Inventory = mongoose.model('Inventory', inventorySchema);
const Order = mongoose.model('Order', orderSchema);

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes

// Simplified Registration - No Email Verification
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({
      email,
      password: hashedPassword,
    });
    
    await user.save();
    
    res.status(201).json({ message: 'User registered successfully! You can now login.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Simplified Login - No Email Verification Check
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, isAdmin: user.isAdmin }, 'your-secret-key');
    res.json({ token, isAdmin: user.isAdmin });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Simplified Forgot Password (Optional - can be removed)
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // For simplicity, just return success message
    // In production, you would send actual reset email
    res.json({ message: 'Password reset instructions would be sent to your email' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Pizza Varieties Routes
app.get('/api/pizza-varieties', async (req, res) => {
  try {
    const varieties = await PizzaVariety.find();
    res.json(varieties);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Inventory Routes
app.get('/api/inventory', authenticateToken, async (req, res) => {
  try {
    let inventory = await Inventory.findOne();
    if (!inventory) {
      // Create default inventory
      inventory = new Inventory({
        pizzaBases: [
          { name: 'Thin Crust', quantity: 50 },
          { name: 'Thick Crust', quantity: 45 },
          { name: 'Stuffed Crust', quantity: 30 },
          { name: 'Gluten Free', quantity: 25 },
          { name: 'Whole Wheat', quantity: 35 }
        ],
        sauces: [
          { name: 'Tomato', quantity: 40 },
          { name: 'White Sauce', quantity: 30 },
          { name: 'BBQ', quantity: 25 },
          { name: 'Pesto', quantity: 20 },
          { name: 'Buffalo', quantity: 15 }
        ],
        cheeses: [
          { name: 'Mozzarella', quantity: 60 },
          { name: 'Cheddar', quantity: 40 },
          { name: 'Parmesan', quantity: 30 }
        ],
        veggies: [
          { name: 'Mushrooms', quantity: 35 },
          { name: 'Bell Peppers', quantity: 40 },
          { name: 'Onions', quantity: 45 },
          { name: 'Olives', quantity: 30 },
          { name: 'Tomatoes', quantity: 25 }
        ],
        meats: [
          { name: 'Pepperoni', quantity: 50 },
          { name: 'Chicken', quantity: 40 },
          { name: 'Beef', quantity: 30 }
        ]
      });
      await inventory.save();
    }
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.put('/api/inventory', authenticateToken, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const inventory = await Inventory.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Order Routes
app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    const order = new Order({
      userId: req.user.userId,
      ...req.body
    });
    
    await order.save();
    
    // Update inventory
    const inventory = await Inventory.findOne();
    order.items.forEach(item => {
      // Decrease inventory quantities (simplified logic)
      const pizzaBase = inventory.pizzaBases.find(p => p.name === item.pizzaBase);
      if (pizzaBase) pizzaBase.quantity--;
      
      const sauce = inventory.sauces.find(s => s.name === item.sauce);
      if (sauce) sauce.quantity--;
      
      const cheese = inventory.cheeses.find(c => c.name === item.cheese);
      if (cheese) cheese.quantity--;
    });
    
    await inventory.save();
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    let orders;
    if (req.user.isAdmin) {
      orders = await Order.find().populate('userId', 'email');
    } else {
      orders = await Order.find({ userId: req.user.userId });
    }
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.put('/api/orders/:id/status', authenticateToken, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Initialize pizza varieties
async function initializePizzaVarieties() {
  const count = await PizzaVariety.countDocuments();
  if (count === 0) {
    const varieties = [
      { name: 'Margherita', description: 'Classic tomato and mozzarella', basePrice: 12.99 },
      { name: 'Pepperoni', description: 'Pepperoni with mozzarella', basePrice: 14.99 },
      { name: 'Veggie Supreme', description: 'Mixed vegetables', basePrice: 16.99 },
      { name: 'Meat Lovers', description: 'Multiple meat toppings', basePrice: 18.99 },
    ];
    
    await PizzaVariety.insertMany(varieties);
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  initializePizzaVarieties();
});