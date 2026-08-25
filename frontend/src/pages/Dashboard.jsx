import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SessionCard from '../components/SessionCard';
import QuizCard from '../components/QuizCard';
import API_URL from '../api';

const Dashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('interview');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const fetchSessions = useCallback(async () => {
    try {
      setError('');
      
      // Fetch interview sessions
      let sessionsData = [];
      try {
        const sessionsResponse = await axios.get(`${API_URL}/api/sessions`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        sessionsData = sessionsResponse.data || [];
      } catch (err) {
        console.error('Error fetching interview sessions:', err);
      }
      
      // Fetch quiz sessions
      let quizzesData = [];
      try {
        const quizzesResponse = await axios.get(`${API_URL}/api/quiz`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        quizzesData = quizzesResponse.data || [];
      } catch (err) {
        console.error('Error fetching quiz sessions:', err);
      }
      
      setSessions(sessionsData);
      setQuizzes(quizzesData);
    } catch (error) {
      console.error('Error in fetchSessions:', error);
      setError('Error loading sessions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleDelete = () => {
    fetchSessions();
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>My Sessions</h2>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        borderBottom: '2px solid #e0e0e0',
      }}>
        <button
          onClick={() => setActiveTab('interview')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'interview' ? '#667eea' : 'transparent',
            color: activeTab === 'interview' ? 'white' : '#666',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: activeTab === 'interview' ? 'bold' : 'normal',
            borderBottom: activeTab === 'interview' ? '3px solid #667eea' : 'none',
            marginBottom: '-2px',
          }}
        >
          Interview Sessions ({sessions.length})
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'quiz' ? '#667eea' : 'transparent',
            color: activeTab === 'quiz' ? 'white' : '#666',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: activeTab === 'quiz' ? 'bold' : 'normal',
            borderBottom: activeTab === 'quiz' ? '3px solid #667eea' : 'none',
            marginBottom: '-2px',
          }}
        >
          Quiz Sessions ({quizzes.length})
        </button>
      </div>

      {/* Interview Sessions Tab */}
      {activeTab === 'interview' && (
        <>
          {sessions.length === 0 ? (
            <div className="empty-state">
              <h3>No interview sessions yet</h3>
              <p>Create your first interview session to get started!</p>
              <button onClick={() => navigate('/session')} style={{ marginTop: '20px' }}>
                Create Interview Session
              </button>
            </div>
          ) : (
            <div className="session-grid">
              {sessions.map((session) => (
                <SessionCard key={session._id} session={session} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Quiz Sessions Tab */}
      {activeTab === 'quiz' && (
        <>
          {quizzes.length === 0 ? (
            <div className="empty-state">
              <h3>No quiz sessions yet</h3>
              <p>Create your first quiz session to get started!</p>
              <button onClick={() => navigate('/quiz')} style={{ marginTop: '20px' }}>
                Create Quiz Session
              </button>
            </div>
          ) : (
            <div className="session-grid">
              {quizzes.map((quiz) => (
                <QuizCard key={quiz._id} quiz={quiz} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;

