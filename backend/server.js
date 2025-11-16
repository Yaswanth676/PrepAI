const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (for debugging)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));
app.use('/api/quiz', require('./routes/quizRoutes'));

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'InterviewPrep AI Backend API is running' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, 'localhost', () => {
  console.log(`Server running on http://localhost:${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EACCES') {
    console.error(`Permission denied on port ${PORT}. Try using a different port or running as administrator.`);
    process.exit(1);
  } else if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please choose a different port.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});

