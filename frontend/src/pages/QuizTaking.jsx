import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const QuizTaking = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [quizSession, setQuizSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const fetchQuizSession = useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5001/api/quiz/${quizId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setQuizSession(response.data);
      setAnswers(new Array(response.data.numberOfQuestions).fill(-1));
    } catch (error) {
      console.error('Error fetching quiz session:', error);
      setError('Error loading quiz session');
    } finally {
      setLoading(false);
    }
  }, [quizId, token]);

  useEffect(() => {
    fetchQuizSession();
  }, [fetchQuizSession]);

  const handleGenerateQuestions = async () => {
    setGeneratingQuestions(true);
    setError('');
    try {
      const response = await axios.post(
        `http://localhost:5001/api/quiz/${quizId}/generate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setQuizSession((prev) => ({
        ...prev,
        questions: response.data.questions,
      }));
    } catch (error) {
      console.error('Error generating questions:', error);
      setError('Error generating questions. Please try again.');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleSelectAnswer = (optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quizSession.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    try {
      const response = await axios.post(
        `http://localhost:5001/api/quiz/${quizId}/submit`,
        { answers },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setResult(response.data);
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setError('Error submitting quiz. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading quiz...</div>;
  }

  if (error && !quizSession) {
    return (
      <div className="container">
        <div className="card">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  if (!quizSession) {
    return (
      <div className="container">
        <div className="card">
          <h2>Quiz not found</h2>
          <button onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  // Show result screen
  if (submitted && result) {
    const getScoreColor = (percentage) => {
      if (percentage >= 80) return '#4CAF50'; // Green
      if (percentage >= 50) return '#FFC107'; // Amber
      return '#F44336'; // Red
    };

    return (
      <div className="container">
        <div className="card" style={{ maxWidth: '700px', margin: '40px auto', textAlign: 'center' }}>
          <h2>Quiz Completed!</h2>
          
          <div style={{
            marginTop: '30px',
            padding: '30px',
            background: 'linear-gradient(135deg, rgba(74, 144, 226, 0.1), rgba(118, 75, 162, 0.1))',
            borderRadius: '10px',
            marginBottom: '30px',
          }}>
            <div style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: getScoreColor(result.percentage),
              marginBottom: '10px',
            }}>
              {result.percentage}%
            </div>
            <div style={{ fontSize: '24px', marginBottom: '20px' }}>
              Score: <strong>{result.score}/{result.totalQuestions}</strong>
            </div>

            {/* Star Rating */}
            <div style={{ marginBottom: '20px', marginTop: '20px' }}>
              <div style={{ fontSize: '36px', letterSpacing: '8px', marginBottom: '10px' }}>
                {result.percentage >= 80 ? '⭐⭐⭐⭐⭐' : 
                 result.percentage >= 70 ? '⭐⭐⭐⭐' : 
                 result.percentage >= 60 ? '⭐⭐⭐' : 
                 result.percentage >= 50 ? '⭐⭐' : 
                 '⭐'}
              </div>
              <div style={{ fontSize: '14px', color: '#999' }}>
                {result.percentage >= 80 ? 'Outstanding Performance!' : 
                 result.percentage >= 70 ? 'Excellent Work!' : 
                 result.percentage >= 60 ? 'Good Job!' : 
                 result.percentage >= 50 ? 'Keep Practicing!' : 
                 'Try Again!'}
              </div>
            </div>

            <div style={{
              fontSize: '18px',
              color: '#666',
              padding: '15px',
              background: 'white',
              borderRadius: '5px',
              marginBottom: '20px',
            }}>
              {result.feedback}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h3>Review Your Answers</h3>
            <div style={{
              maxHeight: '400px',
              overflowY: 'auto',
              textAlign: 'left',
              background: '#f5f5f5',
              padding: '20px',
              borderRadius: '5px',
            }}>
              {result.questions.map((question, index) => (
                <div key={index} style={{
                  marginBottom: '20px',
                  padding: '15px',
                  background: 'white',
                  borderRadius: '5px',
                  borderLeft: `4px solid ${question.isCorrect ? '#4CAF50' : '#F44336'}`,
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                    Q{index + 1}: {question.question}
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    {question.options.map((option, optIndex) => (
                      <div key={optIndex} style={{
                        padding: '8px',
                        margin: '5px 0',
                        background: optIndex === question.correctAnswer ? '#E8F5E9' : 
                                   optIndex === question.userAnswer && !question.isCorrect ? '#FFEBEE' : '#f9f9f9',
                        borderRadius: '3px',
                        border: optIndex === question.correctAnswer ? '2px solid #4CAF50' :
                               optIndex === question.userAnswer && !question.isCorrect ? '2px solid #F44336' : '1px solid #ddd',
                      }}>
                        <input type="radio" disabled checked={optIndex === question.userAnswer} />
                        {' '}{option}
                        {optIndex === question.correctAnswer && <span style={{ color: '#4CAF50', marginLeft: '10px' }}>✓ Correct</span>}
                        {optIndex === question.userAnswer && !question.isCorrect && <span style={{ color: '#F44336', marginLeft: '10px' }}>✗ Your answer</span>}
                      </div>
                    ))}
                  </div>
                  {question.explanation && (
                    <div style={{
                      padding: '12px',
                      background: '#f0f7ff',
                      borderRadius: '4px',
                      borderLeft: '3px solid #2196F3',
                      marginTop: '10px',
                    }}>
                      <div style={{ fontWeight: '600', color: '#2196F3', marginBottom: '6px', fontSize: '13px' }}>
                        💡 Explanation:
                      </div>
                      <div style={{ color: '#555', fontSize: '13px', lineHeight: '1.5' }}>
                        {question.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
            <button 
              className="btn-secondary"
              onClick={() => navigate('/quiz')}
            >
              Take Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show quiz taking screen
  if (!quizSession.questions || quizSession.questions.length === 0) {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: '700px', margin: '40px auto' }}>
          <h2>{quizSession.title}</h2>
          <div style={{ marginBottom: '20px' }}>
            <p><strong>Difficulty:</strong> {quizSession.difficulty}</p>
            <p><strong>Topics:</strong> {quizSession.topics}</p>
            <p><strong>Number of Questions:</strong> {quizSession.numberOfQuestions}</p>
          </div>
          {error && <div className="error-message">{error}</div>}
          <button
            onClick={handleGenerateQuestions}
            disabled={generatingQuestions}
            style={{ width: '100%' }}
          >
            {generatingQuestions ? 'Generating Questions...' : 'Generate Questions'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => navigate('/dashboard')}
            style={{ width: '100%', marginTop: '10px' }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quizSession.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizSession.questions.length) * 100;

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '1000px', margin: '40px auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>{quizSession.title}</h2>
          <button className="btn-secondary" onClick={() => navigate('/dashboard')}>Exit</button>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span>Question {currentQuestionIndex + 1} of {quizSession.questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div style={{
            width: '100%',
            height: '8px',
            background: '#e0e0e0',
            borderRadius: '4px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #667eea, #764ba2)',
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>

        {/* Question */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '25px', color: '#333', lineHeight: '1.6', fontSize: '18px' }}>
            {currentQuestion.question}
          </h3>

          {/* Options - Full Width Boxes */}
          <div>
            {currentQuestion.options.map((option, index) => (
              <div
                key={index}
                onClick={() => handleSelectAnswer(index)}
                style={{
                  padding: '18px 20px',
                  margin: '12px 0',
                  border: answers[currentQuestionIndex] === index ? '2px solid #667eea' : '1px solid #ddd',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: answers[currentQuestionIndex] === index ? 'rgba(102, 126, 234, 0.08)' : '#fff',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  minHeight: '70px',
                }}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestionIndex}`}
                  checked={answers[currentQuestionIndex] === index}
                  onChange={() => handleSelectAnswer(index)}
                  style={{ 
                    cursor: 'pointer',
                    marginTop: '6px',
                    flexShrink: 0,
                    width: '20px',
                    height: '20px',
                  }}
                />
                <span style={{ 
                  wordWrap: 'break-word',
                  whiteSpace: 'normal',
                  lineHeight: '1.6',
                  fontSize: '15px',
                  fontWeight: answers[currentQuestionIndex] === index ? '600' : '500',
                  color: '#333',
                }}>
                  {String.fromCharCode(65 + index)}. {option}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}>
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary"
          >
            Previous
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            {currentQuestionIndex < quizSession.questions.length - 1 ? (
              <button onClick={handleNext}>Next</button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                style={{ background: '#4CAF50' }}
              >
                Submit Quiz
              </button>
            )}
          </div>
        </div>

        {/* Question indicator */}
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#999' }}>
          {answers.map((answer, index) => (
            <span
              key={index}
              style={{
                display: 'inline-block',
                width: '30px',
                height: '30px',
                margin: '5px',
                borderRadius: '50%',
                background: answer === -1 ? '#e0e0e0' : '#667eea',
                color: answer === -1 ? '#999' : 'white',
                lineHeight: '30px',
                cursor: 'pointer',
              }}
              onClick={() => setCurrentQuestionIndex(index)}
            >
              {index + 1}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuizTaking;
