// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path'); // <-- added

const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');

dotenv.config();

const app = express();

// ===== CORS: allow React frontend =====
app.use(
  cors({
    origin: 'http://localhost:3000', // React app
    credentials: true,
  })
);

// ===== JSON body parsing =====
app.use(express.json());

// ===== Serve uploaded images statically =====
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ===== Simple health-check route =====
app.get('/', (req, res) => {
  res.json({ message: 'Employee Management API is running' });
});

// ===== MongoDB connection =====
const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/employee-management-assignment2'; // fresh DB name

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB connected to:', MONGO_URI))
  .catch((err) => console.error('MongoDB connection error:', err));

// ===== API routes =====
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);

// ===== Start server =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
