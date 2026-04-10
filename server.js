const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// Connecting to my MongoDB Atlas cluster
const mongoURI = "mongodb+srv://Her_majesty__:pk9UjBU8aHKQMDMJ@whew.9sgrg2w.mongodb.net/?appName=Whew";

mongoose.connect(mongoURI)
  .then(() => console.log("Database connected successfully"))
  .catch(err => console.log("Database connection error: ", err));

// Schema for tracking daily activities
const Activity = mongoose.model('Activity', {
  userId: String,
  category: String, // can be food, transport, or energy
  value: Number,    // amount of CO2
  date: { type: Date, default: Date.now }
});

// Schema for user registration
const User = mongoose.model('User', {
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

// --- API ENDPOINTS ---

// Register new users
app.post('/api/register', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.send({ message: "User account created", userId: user._id });
  } catch (err) {
    res.status(400).send({ error: "Could not register user" });
  }
});

// User login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    res.send({ message: "Login successful", userId: user._id });
  } else {
    res.status(401).send({ error: "Details are incorrect" });
  }
});

// Save a new emission log
app.post('/api/logs', async (req, res) => {
  const log = new Activity(req.body);
  await log.save();
  res.send({ message: "Log saved", log });
});

// Engine to calculate totals and give tips
app.get('/api/insights/:userId', async (req, res) => {
  const logs = await Activity.find({ userId: req.params.userId });
  
  // Calculating totals for each category
  const totals = logs.reduce((acc, log) => {
    acc[log.category] = (acc[log.category] || 0) + log.value;
    return acc;
  }, {});

  const categories = Object.keys(totals);
  const highest = categories.reduce((a, b) => totals[a] > totals[b] ? a : b, 'none');

  // Logic for personalized advice based on highest category
  let tip = "You're doing a great job tracking your footprint!";
  if (highest === 'transport') tip = "Transport is your main emission source. Maybe try walking or cycling more?";
  if (highest === 'food') tip = "Food emissions are high. Reducing meat intake could help lower your footprint.";

  res.send({ highest, tip, totals });
});

app.listen(5000, () => console.log("Server is running on port 5000"));