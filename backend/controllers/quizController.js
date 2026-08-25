const QuizSession = require('../models/QuizSession');
const User = require('../models/User');
const axios = require('axios');
const mongoose = require('mongoose');

// @desc    Create a new quiz session
// @route   POST /api/quiz
// @access  Private
const createQuizSession = async (req, res) => {
  try {
    const { title, difficulty, topics, numberOfQuestions } = req.body;

    console.log('Creating quiz with data:', { title, difficulty, topics, numberOfQuestions });

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Quiz title is required' });
    }
    if (!difficulty) {
      return res.status(400).json({ message: 'Difficulty level is required' });
    }
    if (!['Low', 'Medium', 'High'].includes(difficulty)) {
      return res.status(400).json({ message: 'Invalid difficulty level. Must be Low, Medium, or High' });
    }
    if (!topics || !topics.trim()) {
      return res.status(400).json({ message: 'Topics are required' });
    }
    if (!numberOfQuestions || numberOfQuestions < 1) {
      return res.status(400).json({ message: 'Number of questions must be at least 1' });
    }

    // Check if user exists
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const quizSession = await QuizSession.create({
      userId: req.user._id,
      title: title.trim(),
      difficulty,
      topics: topics.trim(),
      numberOfQuestions: parseInt(numberOfQuestions),
      questions: [],
      score: 0,
      totalQuestions: parseInt(numberOfQuestions),
      isCompleted: false,
    });

    console.log('Quiz session created:', quizSession._id);

    // Add quiz session to user's quizSessions array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { quizSessions: quizSession._id },
    });

    console.log('Quiz added to user sessions');

    res.status(201).json(quizSession);
  } catch (error) {
    console.error('Create quiz session error:', error);
    res.status(500).json({ 
      message: 'Error creating quiz session', 
      error: error.message,
      details: error.toString()
    });
  }
};

// @desc    Get all quiz sessions for logged-in user
// @route   GET /api/quiz
// @access  Private
const getQuizSessions = async (req, res) => {
  try {
    const quizSessions = await QuizSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json(quizSessions);
  } catch (error) {
    console.error('Get quiz sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get a single quiz session
// @route   GET /api/quiz/:id
// @access  Private
const getQuizSession = async (req, res) => {
  try {
    const quizSession = await QuizSession.findById(req.params.id);

    if (!quizSession) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    // Check if quiz belongs to user
    if (quizSession.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(quizSession);
  } catch (error) {
    console.error('Get quiz session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Generate MCQ questions using Gemini
// @route   POST /api/quiz/:id/generate
// @access  Private
const generateMCQQuestions = async (req, res) => {
  try {
    const { id } = req.params;
    const quizSession = await QuizSession.findById(id);

    if (!quizSession) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    if (quizSession.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { difficulty, topics, numberOfQuestions } = quizSession;

    const prompt = `Generate ${numberOfQuestions} multiple choice questions for ${difficulty} level on topics: ${topics}.

For each question, provide in this exact JSON format (no markdown, just raw JSON):
{
  "question": "Question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0
}

Generate exactly ${numberOfQuestions} questions. The correctAnswer should be 0, 1, 2, or 3 (index of correct option).
Return ONLY a JSON array, no other text. Start with [ and end with ].`;

    // Call Gemini API
    const geminiResponse = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    let responseText = geminiResponse.data.candidates[0].content.parts[0].text;
    
    // Clean up the response - remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse the JSON response
    let questions = [];
    try {
      questions = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse questions from AI response');
      }
    }

    // Validate and format questions
    const formattedQuestions = questions.map((q) => ({
      _id: new mongoose.Types.ObjectId(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      userAnswer: -1,
      isCorrect: false,
    }));

    // Update quiz session with questions
    quizSession.questions = formattedQuestions;
    await quizSession.save();

    res.json({ 
      message: 'Questions generated successfully',
      questions: formattedQuestions 
    });
  } catch (error) {
    console.error('Generate MCQ error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Error generating MCQ questions',
      error: error.response?.data || error.message 
    });
  }
};

// @desc    Submit quiz answers and calculate score
// @route   POST /api/quiz/:id/submit
// @access  Private
const submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body; // answers should be array of user's selected option indices

    const quizSession = await QuizSession.findById(id);

    if (!quizSession) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    if (quizSession.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Calculate score
    let score = 0;
    quizSession.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      question.userAnswer = userAnswer;
      question.isCorrect = userAnswer === question.correctAnswer;
      if (question.isCorrect) {
        score++;
      }
    });

    const percentage = Math.round((score / quizSession.questions.length) * 100);
    let feedback = '';

    if (percentage >= 70) {
      feedback = '🎉 Excellent! You scored above 70%. Great job!';
    } else if (percentage >= 50) {
      feedback = '👍 Good effort! You scored above 50%. Keep practicing!';
    } else {
      feedback = '📚 Keep learning! Review the topics and try again.';
    }

    quizSession.score = score;
    quizSession.percentage = percentage;
    quizSession.feedback = feedback;
    quizSession.isCompleted = true;

    await quizSession.save();

    res.json({
      score,
      totalQuestions: quizSession.questions.length,
      percentage,
      feedback,
      questions: quizSession.questions,
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a quiz session
// @route   DELETE /api/quiz/:id
// @access  Private
const deleteQuizSession = async (req, res) => {
  try {
    const quizSession = await QuizSession.findById(req.params.id);

    if (!quizSession) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    // Check if quiz belongs to user
    if (quizSession.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Remove quiz session from user's quizSessions array
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { quizSessions: req.params.id },
    });

    await QuizSession.findByIdAndDelete(req.params.id);

    res.json({ message: 'Quiz session deleted successfully' });
  } catch (error) {
    console.error('Delete quiz session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createQuizSession,
  getQuizSessions,
  getQuizSession,
  generateMCQQuestions,
  submitQuiz,
  deleteQuizSession,
};
