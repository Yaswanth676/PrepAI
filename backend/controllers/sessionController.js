const Session = require('../models/Session');
const User = require('../models/User');
const axios = require('axios');

// @desc    Create a new session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, description } = req.body;

    const session = await Session.create({
      userId: req.user._id,
      role,
      experience,
      topicsToFocus,
      description,
    });

    // Add session to user's sessions array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { sessions: session._id },
    });

    res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all sessions for logged-in user
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a session
// @route   PUT /api/sessions/:id
// @access  Private
const updateSession = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, description } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if session belongs to user
    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Update session
    session.role = role || session.role;
    session.experience = experience || session.experience;
    session.topicsToFocus = topicsToFocus || session.topicsToFocus;
    if (description !== undefined) session.description = description;

    const updatedSession = await session.save();

    res.json(updatedSession);
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a session
// @route   DELETE /api/sessions/:id
// @access  Private
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if session belongs to user
    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Remove session from user's sessions array
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { sessions: session._id },
    });

    await Session.findByIdAndDelete(req.params.id);

    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Generate AI questions using Gemini
// @route   POST /api/sessions/ai
// @access  Private
const generateAIQuestions = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, sessionId, numberOfQuestions = 10, appendToExisting = false, existingQuestionsCount = 0 } = req.body;

    if (!role || !experience || !topicsToFocus) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const questionCount = numberOfQuestions || 10;
    const startNumber = appendToExisting ? existingQuestionsCount + 1 : 1;
    const endNumber = startNumber + questionCount - 1;

    // Prepare prompt for Gemini
    let prompt = '';
    if (appendToExisting) {
      prompt = `Generate ${questionCount} additional interview questions for a ${role} position with ${experience} experience level. Focus on these topics: ${topicsToFocus}. Include both technical and behavioral questions. These are additional questions to supplement existing ones.

Format each question as follows:
**${startNumber}. [Question text here]**
* **Explanation:** [Detailed explanation of what this question assesses and what a good answer should demonstrate]

Repeat this format for all ${questionCount} questions. Number them sequentially starting from ${startNumber} (${startNumber}, ${startNumber + 1}, ${startNumber + 2}, etc. up to ${endNumber}). Make sure each question has a clear, detailed explanation.`;
    } else {
      prompt = `Generate ${questionCount} interview questions for a ${role} position with ${experience} experience level. Focus on these topics: ${topicsToFocus}. Include both technical and behavioral questions.

Format each question as follows:
**1. [Question text here]**
* **Explanation:** [Detailed explanation of what this question assesses and what a good answer should demonstrate]

Repeat this format for all ${questionCount} questions. Number them sequentially (1, 2, 3, etc.). Make sure each question has a clear, detailed explanation.`;
    }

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

    const aiResponse = geminiResponse.data.candidates[0].content.parts[0].text;

    // If sessionId is provided, update the session with AI response
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session) {
        if (appendToExisting && session.aiResponse) {
          // Append to existing response
          session.aiResponse = session.aiResponse + '\n\n' + aiResponse;
        } else {
          // Replace with new response
          session.aiResponse = aiResponse;
        }
        await session.save();
      }
    }

    res.json({ aiResponse });
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Error generating AI questions',
      error: error.response?.data || error.message 
    });
  }
};

module.exports = {
  createSession,
  getSessions,
  updateSession,
  deleteSession,
  generateAIQuestions,
};

