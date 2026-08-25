import React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../api';

const SessionCard = ({ session, onDelete }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        await axios.delete(`${API_URL}/api/sessions/${session._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        onDelete();
      } catch (error) {
        console.error('Error deleting session:', error);
        alert('Error deleting session');
      }
    }
  };

  const handleViewAI = () => {
    navigate(`/interview/${session._id}`);
  };

  return (
    <div className="session-card">
      <h3>{session.role}</h3>
      <p><strong>Experience:</strong> {session.experience}</p>
      <p><strong>Topics:</strong> {session.topicsToFocus}</p>
      {session.description && (
        <p><strong>Description:</strong> {session.description.substring(0, 100)}...</p>
      )}
      <p><strong>Created:</strong> {new Date(session.createdAt).toLocaleDateString()}</p>
      <div className="session-card-actions">
        <button onClick={handleViewAI}>View AI Questions</button>
        <button className="btn-danger" onClick={handleDelete}>Delete</button>
      </div>
    </div>
  );
};

export default SessionCard;

