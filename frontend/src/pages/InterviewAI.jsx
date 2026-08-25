import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import QuestionAccordion from '../components/QuestionAccordion';
import API_URL from '../api';

const InterviewAI = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [session, setSession] = useState(null);
  const [aiResponse, setAiResponse] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingSession, setFetchingSession] = useState(true);

  // Parse AI response into structured questions
  const parseAIResponse = (response) => {
    if (!response) return [];

    const questions = [];
    const lines = response.split('\n').map(l => l.trim()).filter(l => l);
    let currentQuestion = null;
    let currentExplanation = '';
    let isInExplanation = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Skip separators and headers
      if (line === '---' || line.startsWith('#') || line.toLowerCase().includes('interview questions')) {
        continue;
      }

      // Detect question patterns (numbered questions like "1.", "**1.**", "Q1:", etc.)
      const questionMatch = line.match(/^(\*\*)?(\d+\.?|Q\d+)\s*(.+?)(\*\*)?$/i);
      
      if (questionMatch) {
        // Save previous question if exists
        if (currentQuestion) {
          questions.push({
            question: currentQuestion,
            explanation: currentExplanation.trim() || 'Click to learn more about this concept.'
          });
        }

        // Start new question
        currentQuestion = questionMatch[3].replace(/\*\*/g, '').trim();
        currentExplanation = '';
        isInExplanation = false;
        continue;
      }

      // Detect explanation patterns
      if (line.toLowerCase().includes('explanation')) {
        isInExplanation = true;
        // Extract text after "Explanation:"
        const explanationText = line.split(/explanation:?\s*/i)[1]?.trim();
        if (explanationText) {
          currentExplanation = explanationText + ' ';
        }
        continue;
      }

      // Continue building explanation if we're in explanation mode
      if (isInExplanation) {
        // Remove markdown formatting
        let cleanLine = line.replace(/\*\*/g, '').replace(/^\*\s*/, '').replace(/^-\s*/, '').trim();
        if (cleanLine) {
          currentExplanation += cleanLine + ' ';
        }
        continue;
      }

      // If we have a question but no explanation marker yet, treat as question continuation
      if (currentQuestion && !isInExplanation) {
        const cleanLine = line.replace(/\*\*/g, '').trim();
        if (cleanLine && !cleanLine.toLowerCase().includes('explanation')) {
          currentQuestion += ' ' + cleanLine;
        }
      }
    }

    // Add last question
    if (currentQuestion) {
      questions.push({
        question: currentQuestion,
        explanation: currentExplanation.trim() || 'Click to learn more about this concept.'
      });
    }

    // If no structured questions found, try alternative parsing
    if (questions.length === 0) {
      // Try to split by numbered patterns
      const sections = response.split(/(?=\d+\.|\*\*\d+\.|Q\d+)/i);
      sections.forEach((section) => {
        const sectionLines = section.split('\n').map(l => l.trim()).filter(l => l);
        if (sectionLines.length > 0) {
          const firstLine = sectionLines[0].replace(/^(\*\*)?(\d+\.?|Q\d+)\s*/i, '').replace(/\*\*/g, '').trim();
          if (firstLine && firstLine.length > 10) {
            let explanation = '';
            let foundExplanation = false;
            
            for (let i = 1; i < sectionLines.length; i++) {
              if (sectionLines[i].toLowerCase().includes('explanation')) {
                foundExplanation = true;
                const explanationText = sectionLines[i].split(/explanation:?\s*/i)[1]?.trim();
                if (explanationText) {
                  explanation = explanationText;
                }
                // Collect remaining lines as explanation
                explanation += ' ' + sectionLines.slice(i + 1).map(l => l.replace(/\*\*/g, '').replace(/^\*\s*/, '').trim()).filter(l => l).join(' ');
                break;
              }
            }
            
            if (!foundExplanation && sectionLines.length > 1) {
              explanation = sectionLines.slice(1).map(l => l.replace(/\*\*/g, '').replace(/^\*\s*/, '').trim()).filter(l => l).join(' ');
            }
            
            questions.push({
              question: firstLine,
              explanation: explanation.trim() || 'Click to learn more about this concept.'
            });
          }
        }
      });
    }

    return questions;
  };

  const fetchSession = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/api/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const foundSession = response.data.find((s) => s._id === sessionId);
      if (foundSession) {
        setSession(foundSession);
        if (foundSession.aiResponse) {
          setAiResponse(foundSession.aiResponse);
          const parsed = parseAIResponse(foundSession.aiResponse);
          setParsedQuestions(parsed);
        }
      }
    } catch (error) {
      console.error('Error fetching session:', error);
    } finally {
      setFetchingSession(false);
    }
  }, [sessionId, token]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const handleGenerateQuestions = async (isMoreQuestions = false) => {
    if (!session) return;

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/sessions/ai`,
        {
          role: session.role,
          experience: session.experience,
          topicsToFocus: session.topicsToFocus,
          sessionId: session._id,
          numberOfQuestions: 10,
          appendToExisting: isMoreQuestions,
          existingQuestionsCount: parsedQuestions.length,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      if (isMoreQuestions) {
        // Append new questions to existing ones
        const newParsed = parseAIResponse(response.data.aiResponse);
        setParsedQuestions([...parsedQuestions, ...newParsed]);
        // Update AI response to include all questions
        setAiResponse((prev) => prev + '\n\n' + response.data.aiResponse);
      } else {
        // First generation - replace everything
        setAiResponse(response.data.aiResponse);
        const parsed = parseAIResponse(response.data.aiResponse);
        setParsedQuestions(parsed);
      }
      
      // Refresh session data
      fetchSession();
    } catch (error) {
      console.error('Error generating AI questions:', error);
      alert('Error generating AI questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingSession) {
    return <div className="loading">Loading session...</div>;
  }

  if (!session) {
    return (
      <div className="container">
        <div className="card">
          <h2>Session not found</h2>
          <button onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '900px', margin: '40px auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Interview Questions - {session.role}</h2>
          <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <p><strong>Role:</strong> {session.role}</p>
          <p><strong>Experience Level:</strong> {session.experience}</p>
          <p><strong>Topics:</strong> {session.topicsToFocus}</p>
        </div>

        {!aiResponse && (
          <button
            onClick={() => handleGenerateQuestions(false)}
            disabled={loading}
            style={{ width: '100%', marginBottom: '20px' }}
          >
            {loading ? 'Generating Questions...' : 'Generate AI Questions'}
          </button>
        )}

        {aiResponse && (
          <div className="card" style={{ background: 'rgba(255, 255, 255, 0.9)', marginTop: '20px' }}>
            <div className="ai-header">
              <span className="ai-badge">AI</span>
              <h2 className="ai-title">Generated Questions & Tips ({parsedQuestions.length} questions)</h2>
            </div>
            
            {parsedQuestions.length > 0 ? (
              <>
                <QuestionAccordion questions={parsedQuestions} />
                <div style={{ marginTop: '30px', textAlign: 'center', paddingTop: '20px', borderTop: '2px solid rgba(74, 144, 226, 0.1)' }}>
                  <button
                    onClick={() => handleGenerateQuestions(true)}
                    disabled={loading}
                    style={{ 
                      padding: '12px 30px',
                      fontSize: '16px',
                      background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    }}
                  >
                    {loading ? 'Generating More Questions...' : 'Get More Questions (+10)'}
                  </button>
                </div>
              </>
            ) : (
              <div className="raw-response">
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#333' }}>
                  {aiResponse}
                </div>
              </div>
            )}
          </div>
        )}

        {!aiResponse && !loading && (
          <div className="empty-state">
            <p>Click "Generate AI Questions" to get interview questions and tips for this session.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewAI;

