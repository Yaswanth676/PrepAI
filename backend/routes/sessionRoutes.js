const express = require('express');
const router = express.Router();
const {
  createSession,
  getSessions,
  updateSession,
  deleteSession,
  generateAIQuestions,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createSession);
router.get('/', protect, getSessions);
router.post('/ai', protect, generateAIQuestions);
router.put('/:id', protect, updateSession);
router.delete('/:id', protect, deleteSession);

module.exports = router;

