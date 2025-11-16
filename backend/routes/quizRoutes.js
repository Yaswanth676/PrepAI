const express = require('express');
const router = express.Router();
const {
  createQuizSession,
  getQuizSessions,
  getQuizSession,
  generateMCQQuestions,
  submitQuiz,
  deleteQuizSession,
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createQuizSession);
router.get('/', protect, getQuizSessions);
router.post('/:id/generate', protect, generateMCQQuestions);
router.post('/:id/submit', protect, submitQuiz);
router.get('/:id', protect, getQuizSession);
router.delete('/:id', protect, deleteQuizSession);

module.exports = router;
