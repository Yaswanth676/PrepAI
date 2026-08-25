import React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../api';

const QuizCard = ({ quiz, onDelete }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this quiz session?')) {
      try {
        await axios.delete(`${API_URL}/api/quiz/${quiz._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        onDelete();
      } catch (error) {
        console.error('Error deleting quiz:', error);
        alert('Error deleting quiz');
      }
    }
  };

  const handleViewQuiz = () => {
    if (quiz.isCompleted) {
      navigate(`/quiz/${quiz._id}`);
    } else {
      navigate(`/quiz/${quiz._id}`);
    }
  };


  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return '#4CAF50'; // Green
    if (percentage < 40) return '#F44336'; // Red
    return '#333'; // Default dark gray
  };

  return (
    <div style={{
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      padding: '20px',
      background: '#fff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      overflow: 'hidden',
    }}>
        <h3 style={{ 
          margin: '0 0 15px 0', 
          fontSize: '20px',
          color: '#2196F3',
          fontWeight:'bold',
        }}>
          {quiz.title}
        </h3>
      
      <div style={{ margin: '0 0 15px 0', fontSize: '14px', lineHeight: '1.8' }}>
        <p style={{ margin: '8px 0', color: '#666' }}>
          <span style={{ color: '#999', fontWeight: '500' }}>Difficulty:</span> {' '}
          <span style={{ color: '#333', fontWeight: '500' }}>{quiz.difficulty}</span>
        </p>
        <p style={{ margin: '8px 0', color: '#666' }}>
          <span style={{ color: '#999', fontWeight: '500' }}>Topics:</span> {' '}
          <span style={{ color: '#333', fontWeight: '500' }}>{quiz.topics}</span>
        </p>
        <p style={{ margin: '8px 0', color: '#666' }}>
          <span style={{ color: '#999', fontWeight: '500' }}>Questions:</span> {' '}
          <span style={{ color: '#333', fontWeight: '500' }}>{quiz.numberOfQuestions}</span>
        </p>
        {quiz.isCompleted && (
          <p style={{ margin: '8px 0', color: '#666' }}>
            <span style={{ color: '#999', fontWeight: '500' }}>Score:</span> {' '}
            <span style={{ color: '#333', fontWeight: '500' }}>
              {quiz.score}/{quiz.totalQuestions}
            </span>
            <span style={{ marginLeft: '15px', color: getScoreColor(quiz.percentage), fontWeight: '600' }}>
              {quiz.percentage}%
            </span>
          </p>
        )}
        <p style={{ margin: '8px 0', color: '#666' }}>
          <span style={{ color: '#999', fontWeight: '500' }}>Created:</span> {' '}
          <span style={{ color: '#333', fontWeight: '500' }}>{formatDate(quiz.createdAt)}</span>
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '18px' }}>
        <button
          onClick={handleViewQuiz}
          style={{ 
            flex: 1, 
            padding: '10px 20px', 
            fontSize: '14px',
            fontWeight: '600',
            background: '#59abeeff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'background 0.3s',
          }}
          onMouseOver={(e) => e.target.style.background = '#61a2e3ff'}
          onMouseOut={(e) => e.target.style.background = '#2196F3'}
        >
          {quiz.isCompleted ? 'Review' : 'Continue'}
        </button>
        <button
          onClick={handleDelete}
          style={{ 
            flex: 1, 
            padding: '10px 20px', 
            fontSize: '14px',
            fontWeight: '600',
            background: '#f08880ff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'background 0.3s',
          }}
          onMouseOver={(e) => e.target.style.background = '#D32F2F'}
          onMouseOut={(e) => e.target.style.background = '#F44336'}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default QuizCard;
