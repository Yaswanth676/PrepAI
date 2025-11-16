import React, { useState } from 'react';

const QuestionAccordion = ({ questions }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleQuestion = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const formatExplanation = (text) => {
    if (!text) return null;

    // Split by backticks to identify code/special sections
    const parts = text.split(/`([^`]+)`/);
    
    return (
      <div>
        {parts.map((part, idx) => {
          // Odd indices are code sections
          if (idx % 2 === 1) {
            return (
              <code key={idx} style={{
                background: '#f5f5f5',
                padding: '2px 6px',
                borderRadius: '3px',
                fontFamily: 'monospace',
                fontSize: '13px',
                color: '#d63384'
              }}>
                {part}
              </code>
            );
          }

          // Split by bold markers (**text**)
          const boldParts = part.split(/\*\*([^*]+)\*\*/);
          
          return (
            <span key={idx}>
              {boldParts.map((boldPart, bIdx) => {
                // Odd indices are bold sections
                if (bIdx % 2 === 1) {
                  return (
                    <strong key={bIdx} style={{ color: '#333', fontWeight: '700' }}>
                      {boldPart}
                    </strong>
                  );
                }

                // Split by colons to identify section headings
                const lines = boldPart.split('\n').filter(l => l.trim());
                
                return (
                  <div key={bIdx}>
                    {lines.map((line, lIdx) => {
                      // Check if line contains a colon (likely a heading)
                      if (line.includes(':') && !line.startsWith('-')) {
                        const [heading, content] = line.split(':');
                        return (
                          <div key={lIdx} style={{ marginBottom: '12px' }}>
                            <div style={{ fontWeight: '700', color: '#2196F3', marginBottom: '6px', fontSize: '14px' }}>
                              {heading.trim()}:
                            </div>
                            {content.trim() && (
                              <div style={{ marginLeft: '12px', color: '#555', fontSize: '13px', lineHeight: '1.6' }}>
                                {content.trim()}
                              </div>
                            )}
                          </div>
                        );
                      }

                      // Check if line is a bullet point
                      if (line.startsWith('-') || line.startsWith('•')) {
                        return (
                          <div key={lIdx} style={{
                            marginLeft: '12px',
                            marginBottom: '8px',
                            color: '#555',
                            fontSize: '13px',
                            lineHeight: '1.6',
                            display: 'flex',
                            gap: '8px'
                          }}>
                            <span style={{ color: '#2196F3', fontWeight: 'bold' }}>•</span>
                            <span>{line.replace(/^[-•]\s*/, '')}</span>
                          </div>
                        );
                      }

                      // Regular text
                      if (line.trim()) {
                        return (
                          <div key={lIdx} style={{
                            marginBottom: '10px',
                            color: '#555',
                            fontSize: '13px',
                            lineHeight: '1.6'
                          }}>
                            {line}
                          </div>
                        );
                      }

                      return null;
                    })}
                  </div>
                );
              })}
            </span>
          );
        })}
      </div>
    );
  };

  if (!questions || questions.length === 0) {
    return <div className="empty-state">No questions available</div>;
  }

  return (
    <div className="questions-container">
      {questions.map((question, index) => (
        <div key={index} className="question-item">
          <div
            className={`question-header ${expandedIndex === index ? 'expanded' : ''}`}
            onClick={() => toggleQuestion(index)}
          >
            <div className="question-number">Q{index + 1}</div>
            <div className="question-text">{question.question}</div>
            <div className="question-arrow">
              {expandedIndex === index ? '▼' : '▶'}
            </div>
          </div>
          {expandedIndex === index && (
            <div 
              className="question-content"
              style={{
                animation: 'slideDown 0.3s ease-out',
              }}
            >
              <div className="explanation-label">Explanation:</div>
              <div className="explanation-text">
                {formatExplanation(question.explanation)}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default QuestionAccordion;

