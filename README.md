# PrepAI

A full-stack MERN application for AI-powered interview preparation with JWT authentication, user profile tracking, and Gemini AI integration.

## 🌟 Features

- **JWT Authentication** - Secure login and signup
- **User Profile Management** - Track user details, bio, social links, and gender
- **Interview Session Management** - Create and manage interview sessions
- **Gemini AI Integration** - Generate personalized interview questions and tips
- **Modern UI** - Glassmorphism design with white/blur theme
- **Session Tracking** - All sessions linked to user profiles

## 🛠️ Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (jsonwebtoken)
- bcryptjs
- Gemini AI API

### Frontend
- React
- React Router
- Axios
- CSS3 (Glassmorphism)

## 📁 Project Structure

```
interviewprep-ai/
├── backend/
│   ├── server.js
│   ├── .env
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Session.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── profileController.js
│   │   └── sessionController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── profileRoutes.js
│   │   └── sessionRoutes.js
│   └── package.json
│
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js
│   │   ├── App.jsx
│   │   ├── styles/
│   │   │   └── main.css
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── SessionCard.jsx
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Signup.jsx
│   │       ├── Dashboard.jsx
│   │       ├── SessionPage.jsx
│   │       ├── InterviewAI.jsx
│   │       └── Profile.jsx
│   └── public/
│       └── index.html
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB)
- Gemini API key

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in backend directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secret_key
```

4. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Profile
- `GET /api/profile/me` - Get current user profile (Protected)
- `PUT /api/profile/update` - Update user profile (Protected)

### Sessions
- `POST /api/sessions` - Create a new session (Protected)
- `GET /api/sessions` - Get all user sessions (Protected)
- `DELETE /api/sessions/:id` - Delete a session (Protected)
- `POST /api/sessions/ai` - Generate AI questions (Protected)

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## 🎨 UI Features

- **Glassmorphism Design** - Modern blur effect with white theme
- **Responsive Layout** - Works on all screen sizes
- **Protected Routes** - Automatic redirect to login if not authenticated
- **Session Cards** - Beautiful card-based session display
- **Profile Management** - Easy-to-use profile editing interface

## 📊 Database Schema

### User Model
- name, email, password (hashed)
- mobile, bio, gender
- socialLinks (linkedin, leetcode, github, portfolio)
- sessions (array of session references)

### Session Model
- userId (reference to User)
- role, experience, topicsToFocus
- description, aiResponse
- createdAt, updatedAt

## 🔗 Database Linking

When a user creates a session:
1. Session is saved in the Session collection
2. Session ID is added to the user's sessions array
3. User profile can display all linked sessions

## 🎯 Usage Flow

1. **Sign Up / Login** - Create an account or login
2. **Create Session** - Fill in role, experience, and topics
3. **Generate AI Questions** - Get personalized interview questions
4. **Manage Profile** - Update your bio, social links, and details
5. **View Sessions** - Access all your past interview sessions

## 🛡️ Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Protected API routes
- CORS configuration
- Input validation

## 📦 Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- cors - Cross-origin resource sharing
- dotenv - Environment variables
- axios - HTTP client for Gemini API

### Frontend
- react - UI library
- react-dom - React DOM renderer
- react-router-dom - Routing
- axios - HTTP client
- react-scripts - Create React App scripts

## 🚨 Troubleshooting

### MongoDB Connection Issues
- Verify your MONGO_URI in `.env`
- Check if your IP is whitelisted in MongoDB Atlas
- Ensure your MongoDB cluster is running

### Gemini API Errors
- Verify your GEMINI_API_KEY is correct
- Check API quota limits
- Ensure internet connection

### CORS Issues
- Backend CORS is configured to allow all origins
- For production, restrict to your frontend domain

## 📄 License

ISC

## 👤 Author

InterviewPrep AI Team

---

**Happy Interview Preparation! 🎉**

