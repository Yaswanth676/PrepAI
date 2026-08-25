import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../api';

const QuizPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    difficulty: '',
    topics: '',
    numberOfQuestions: 10,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'numberOfQuestions' ? parseInt(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate form
    if (!formData.title.trim()) {
      setError('Please enter a quiz title');
      return;
    }
    if (!formData.difficulty) {
      setError('Please select a difficulty level');
      return;
    }
    if (!formData.topics.trim()) {
      setError('Please enter topics');
      return;
    }
    if (!formData.numberOfQuestions) {
      setError('Please select number of questions');
      return;
    }
    
    setLoading(true);

    try {
      // Ensure numberOfQuestions is a number
      const payload = {
        title: formData.title.trim(),
        difficulty: formData.difficulty,
        topics: formData.topics.trim(),
        numberOfQuestions: parseInt(formData.numberOfQuestions),
      };
      
      console.log('Sending quiz creation request:', payload);
      
      // Create quiz session
      const response = await axios.post(
        `${API_URL}/api/quiz`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Quiz created successfully:', response.data);
      
      // Navigate to quiz taking page
      navigate(`/quiz/${response.data._id}`);
    } catch (error) {
      console.error('Quiz creation error:', error);
      console.error('Error response:', error.response?.data);
      setError(
        error.response?.data?.message || 
        error.response?.data?.error ||
        error.message ||
        'Error creating quiz session'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '600px', margin: '40px auto' }}>
        <h2>Create New Quiz Session</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Quiz Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., JavaScript Basics, React Advanced"
              required
            />
          </div>

          <div className="form-group">
            <label>Difficulty Level *</label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              required
            >
              <option value="">Select difficulty level</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Topics *</label>
            <input
              type="text"
              name="topics"
              value={formData.topics}
              onChange={handleChange}
              placeholder="e.g., React, Hooks, State Management"
              required
            />
          </div>

          <div className="form-group">
            <label>Number of Questions *</label>
            <select
              name="numberOfQuestions"
              value={formData.numberOfQuestions}
              onChange={handleChange}
              required
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Quiz...' : 'Create Quiz'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/dashboard')}
            style={{ marginLeft: '10px' }}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuizPage;
