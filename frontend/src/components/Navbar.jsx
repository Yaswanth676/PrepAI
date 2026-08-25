import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../api';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      fetchUserProfile();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/profile/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!token) {
    return (
      <nav className="navbar">
        <h1>InterviewPrep AI</h1>
        <div className="navbar-links">
          <Link to="/login">Login</Link>
          <Link to="/signup">Signup</Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <h1>InterviewPrep AI</h1>
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/session">Create Interview</Link>
        <Link to="/quiz">Create Quiz</Link>
        
        <div 
          style={{ position: 'relative' }}
        >
          <button 
            className='profile-button'
            onClick={() => setShowProfilePopup(!showProfilePopup)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0',
              fontSize: '20px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#2196F3',
              color: 'white',
              fontWeight: '600'
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'P'}
          </button>
          
          {showProfilePopup && user && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              padding: '16px',
              minWidth: '250px',
              zIndex: 1000
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <p style={{ margin: '0', fontWeight: '600', color: '#333' }}>
                  {user.name}
                </p>
                <button
                  onClick={() => setShowProfilePopup(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    color: '#999',
                    padding: '0',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ✕
                </button>
              </div>
              <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: '14px' }}>
                {user.email}
              </p>
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: '#F44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'background 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = '#D32F2F'}
                onMouseOut={(e) => e.target.style.background = '#F44336'}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

