import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'sessions'
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    bio: '',
    gender: '',
    socialLinks: {
      linkedin: '',
      leetcode: '',
      github: '',
      portfolio: '',
    },
  });
  const [sessionFormData, setSessionFormData] = useState({
    role: '',
    experience: '',
    topicsToFocus: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const token = localStorage.getItem('token');

  const fetchProfile = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/profile/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUser(response.data);
      setFormData({
        name: response.data.name || '',
        mobile: response.data.mobile || '',
        bio: response.data.bio || '',
        gender: response.data.gender || '',
        socialLinks: {
          linkedin: response.data.socialLinks?.linkedin || '',
          leetcode: response.data.socialLinks?.leetcode || '',
          github: response.data.socialLinks?.github || '',
          portfolio: response.data.socialLinks?.portfolio || '',
        },
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchSessions = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/sessions', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  }, [token]);

  useEffect(() => {
    fetchProfile();
    fetchSessions();
  }, [fetchProfile, fetchSessions]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('socialLinks.')) {
      const socialKey = name.split('.')[1];
      setFormData({
        ...formData,
        socialLinks: {
          ...formData.socialLinks,
          [socialKey]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSessionChange = (e) => {
    setSessionFormData({
      ...sessionFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await axios.put(
        'http://localhost:5001/api/profile/update',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setUser(response.data);
      setEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating profile');
    }
  };

  const handleEditSession = (session) => {
    setEditingSession(session._id);
    setSessionFormData({
      role: session.role,
      experience: session.experience,
      topicsToFocus: session.topicsToFocus,
      description: session.description || '',
    });
  };

  const handleUpdateSession = async (sessionId) => {
    try {
      await axios.put(
        `http://localhost:5001/api/sessions/${sessionId}`,
        sessionFormData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setEditingSession(null);
      fetchSessions();
      setSuccess('Session updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating session');
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        await axios.delete(`http://localhost:5001/api/sessions/${sessionId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        fetchSessions();
        fetchProfile();
        setSuccess('Session deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError('Error deleting session');
      }
    }
  };

  const handleViewAI = (sessionId) => {
    navigate(`/interview/${sessionId}`);
  };

  // Calculate statistics
  const stats = {
    totalSessions: sessions.length,
    sessionsWithAI: sessions.filter(s => s.aiResponse && s.aiResponse.trim()).length,
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  return (
    <div className="container">
      <div className="profile-container">
        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <div className="stat-value">{stats.totalSessions}</div>
              <div className="stat-label">Total Sessions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <div className="stat-value">{stats.sessionsWithAI}</div>
              <div className="stat-label">With AI Questions</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile Info
          </button>
          <button
            className={`tab-button ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('sessions')}
          >
            My Sessions ({sessions.length})
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="card profile-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>My Profile</h2>
              {!editing && (
                <button onClick={() => setEditing(true)}>Edit Profile</button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={user?.email}
                    disabled
                    style={{ background: '#f5f5f5' }}
                  />
                </div>

                <div className="form-group">
                  <label>Mobile</label>
                  <input
                    type="text"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Social Links</h3>

                <div className="form-group">
                  <label>LinkedIn</label>
                  <input
                    type="url"
                    name="socialLinks.linkedin"
                    value={formData.socialLinks.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                  />
                </div>

                <div className="form-group">
                  <label>LeetCode</label>
                  <input
                    type="url"
                    name="socialLinks.leetcode"
                    value={formData.socialLinks.leetcode}
                    onChange={handleChange}
                    placeholder="https://leetcode.com/yourprofile"
                  />
                </div>

                <div className="form-group">
                  <label>GitHub</label>
                  <input
                    type="url"
                    name="socialLinks.github"
                    value={formData.socialLinks.github}
                    onChange={handleChange}
                    placeholder="https://github.com/yourprofile"
                  />
                </div>

                <div className="form-group">
                  <label>Portfolio</label>
                  <input
                    type="url"
                    name="socialLinks.portfolio"
                    value={formData.socialLinks.portfolio}
                    onChange={handleChange}
                    placeholder="https://yourportfolio.com"
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit">Save Changes</button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setEditing(false);
                      fetchProfile();
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info">
                <div className="info-row">
                  <span className="info-label">Name:</span>
                  <span className="info-value">{user?.name || 'Not set'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user?.email}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Mobile:</span>
                  <span className="info-value">{user?.mobile || 'Not set'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Bio:</span>
                  <span className="info-value">{user?.bio || 'Not set'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Gender:</span>
                  <span className="info-value">{user?.gender || 'Not set'}</span>
                </div>

                <h3 style={{ marginTop: '30px', marginBottom: '15px' }}>Social Links</h3>
                <div className="info-row">
                  <span className="info-label">LinkedIn:</span>
                  <span className="info-value">
                    {user?.socialLinks?.linkedin ? (
                      <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                        {user.socialLinks.linkedin}
                      </a>
                    ) : (
                      'Not set'
                    )}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">LeetCode:</span>
                  <span className="info-value">
                    {user?.socialLinks?.leetcode ? (
                      <a href={user.socialLinks.leetcode} target="_blank" rel="noopener noreferrer">
                        {user.socialLinks.leetcode}
                      </a>
                    ) : (
                      'Not set'
                    )}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">GitHub:</span>
                  <span className="info-value">
                    {user?.socialLinks?.github ? (
                      <a href={user.socialLinks.github} target="_blank" rel="noopener noreferrer">
                        {user.socialLinks.github}
                      </a>
                    ) : (
                      'Not set'
                    )}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Portfolio:</span>
                  <span className="info-value">
                    {user?.socialLinks?.portfolio ? (
                      <a href={user.socialLinks.portfolio} target="_blank" rel="noopener noreferrer">
                        {user.socialLinks.portfolio}
                      </a>
                    ) : (
                      'Not set'
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="card sessions-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>My Interview Sessions</h2>
              <button onClick={() => navigate('/session')}>Create New Session</button>
            </div>

            {sessions.length === 0 ? (
              <div className="empty-state">
                <h3>No sessions yet</h3>
                <p>Create your first interview session to get started!</p>
                <button onClick={() => navigate('/session')} style={{ marginTop: '20px' }}>
                  Create New Session
                </button>
              </div>
            ) : (
              <div className="sessions-list">
                {sessions.map((session) => (
                  <div key={session._id} className="session-item">
                    {editingSession === session._id ? (
                      <div className="session-edit-form">
                        <div className="form-group">
                          <label>Role</label>
                          <input
                            type="text"
                            name="role"
                            value={sessionFormData.role}
                            onChange={handleSessionChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Experience Level</label>
                          <select
                            name="experience"
                            value={sessionFormData.experience}
                            onChange={handleSessionChange}
                            required
                          >
                            <option value="">Select experience level</option>
                            <option value="Entry Level">Entry Level</option>
                            <option value="Mid Level">Mid Level</option>
                            <option value="Senior Level">Senior Level</option>
                            <option value="Expert">Expert</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Topics to Focus On</label>
                          <input
                            type="text"
                            name="topicsToFocus"
                            value={sessionFormData.topicsToFocus}
                            onChange={handleSessionChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Description</label>
                          <textarea
                            name="description"
                            value={sessionFormData.description}
                            onChange={handleSessionChange}
                            rows="3"
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => handleUpdateSession(session._id)}>Save</button>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setEditingSession(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="session-header">
                          <div className="session-main-info">
                            <h3>{session.role}</h3>
                            <div className="session-meta">
                              <span className="session-badge">{session.experience}</span>
                              <span className="session-date">
                                {new Date(session.createdAt).toLocaleDateString()}
                              </span>
                              {session.aiResponse && (
                                <span className="ai-badge-small">🤖 AI Generated</span>
                              )}
                            </div>
                          </div>
                          <div className="session-actions">
                            <button onClick={() => handleViewAI(session._id)}>View AI</button>
                            <button onClick={() => handleEditSession(session)}>Edit</button>
                            <button className="btn-danger" onClick={() => handleDeleteSession(session._id)}>Delete</button>
                          </div>
                        </div>
                        <div className="session-details">
                          <p><strong>Topics:</strong> {session.topicsToFocus}</p>
                          {session.description && (
                            <p><strong>Description:</strong> {session.description}</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
