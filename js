// server.js
const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

// ====== Configuration ======
const JWT_SECRET = 'supersecretkey'; // Use environment variable in real apps

// Hardcoded user (for demo purposes)
const USER = {
  username: 'bankuser',
  password: 'securepass'
};

// In-memory account balance (for simplicity)
let accountBalance = 1000;

// ====== Middleware: Verify JWT Token ======
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader)
    return res.status(401).json({ error: '❌ Missing Authorization header' });

  const token = authHeader.split(' ')[1];
  if (!token)
    return res.status(401).json({ error: '❌ Missing Bearer token' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err)
      return res.status(403).json({ error: '🚫 Invalid or expired token' });
    req.user = user;
    next();
  });
}

// ====== Routes ======

// Public route: Login to get JWT token
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({
      message: '✅ Login successful',
      token,
      note: 'Use this token as a Bearer token in Authorization header.'
    });
  } else {
    return res.status(401).json({ error: '🚫 Invalid username or password' });
  }
});

// Protected route: Get account balance
app.get('/balance', authenticateToken, (req, res) => {
  res.json({
    message: '💰 Account balance retrieved successfully',
    username: req.user.username,
    balance: accountBalance
  });
});

// Protected route: Deposit money
app.post('/deposit', authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: '❌ Deposit amount must be positive' });
  }
  accountBalance += amount;
  res.json({
    message: `✅ Successfully deposited $${amount}`,
    newBalance: accountBalance
  });
});

// Protected route: Withdraw money
app.post('/withdraw', authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: '❌ Withdrawal amount must be positive' });
  }
  if (amount > accountBalance) {
    return res.status(400).json({ error: '🚫 Insufficient funds' });
  }
  accountBalance -= amount;
  res.json({
    message: `✅ Successfully withdrew $${amount}`,
    newBalance: accountBalance
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('🏦 Welcome to the Secure Banking API with JWT Authentication');
});

// ====== Start Server ======
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
