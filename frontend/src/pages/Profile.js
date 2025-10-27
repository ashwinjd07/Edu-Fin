import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { profileService } from '../services/authService';

const Profile = ({ user, onLogout }) => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await profileService.getProfile();
      setProfile(response.user);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await profileService.updateProfile(profile);
      setMessage('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      setMessage('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'conservative': return 'success';
      case 'moderate': return 'warning';
      case 'aggressive': return 'danger';
      default: return 'secondary';
    }
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h1>Investor Profile</h1>
          <p className="text-muted">Manage your personal information and investment preferences</p>
        </Col>
      </Row>

      {message && <Alert variant="success">{message}</Alert>}

      <Row>
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Personal Information</h5>
              <Button 
                variant={editing ? "outline-secondary" : "outline-primary"} 
                size="sm"
                onClick={() => setEditing(!editing)}
              >
                {editing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </Card.Header>
            <Card.Body>
              {editing ? (
                <Form>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control
                          type="text"
                          value={profile.full_name || ''}
                          onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Username</Form.Label>
                        <Form.Control type="text" value={profile.username} disabled />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control type="email" value={profile.email} disabled />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number</Form.Label>
                        <Form.Control
                          type="tel"
                          value={profile.phone || ''}
                          onChange={(e) => setProfile({...profile, phone: e.target.value})}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Risk Tolerance</Form.Label>
                        <Form.Select
                          value={profile.risk_tolerance}
                          onChange={(e) => setProfile({...profile, risk_tolerance: e.target.value})}
                        >
                          <option value="conservative">Conservative</option>
                          <option value="moderate">Moderate</option>
                          <option value="aggressive">Aggressive</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Investment Goal</Form.Label>
                        <Form.Select
                          value={profile.investment_goal}
                          onChange={(e) => setProfile({...profile, investment_goal: e.target.value})}
                        >
                          <option value="growth">Growth</option>
                          <option value="income">Income</option>
                          <option value="balanced">Balanced</option>
                          <option value="preservation">Capital Preservation</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Experience Level</Form.Label>
                        <Form.Select
                          value={profile.experience_level}
                          onChange={(e) => setProfile({...profile, experience_level: e.target.value})}
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button variant="primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Form>
              ) : (
                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <strong>Full Name:</strong>
                      <p className="text-muted">{profile.full_name || 'Not provided'}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Username:</strong>
                      <p className="text-muted">{profile.username}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Email:</strong>
                      <p className="text-muted">{profile.email}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Phone:</strong>
                      <p className="text-muted">{profile.phone || 'Not provided'}</p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <strong>Risk Tolerance:</strong>
                      <p>
                        <Badge bg={getRiskColor(profile.risk_tolerance)}>
                          {profile.risk_tolerance?.toUpperCase()}
                        </Badge>
                      </p>
                    </div>
                    <div className="mb-3">
                      <strong>Investment Goal:</strong>
                      <p className="text-muted">{profile.investment_goal}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Experience Level:</strong>
                      <p className="text-muted">{profile.experience_level}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Member Since:</strong>
                      <p className="text-muted">January 2024</p>
                    </div>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          {/* Account Summary */}
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-white">
              <h6 className="mb-0">Account Summary</h6>
            </Card.Header>
            <Card.Body>
              <div className="text-center">
                <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                     style={{width: '80px', height: '80px'}}>
                  <i className="fas fa-user fa-2x text-white"></i>
                </div>
                <h5>{profile.full_name || profile.username}</h5>
                <p className="text-muted">Active Investor</p>
                
                <div className="d-grid gap-2">
                  <Button variant="outline-danger" onClick={onLogout}>
                    <i className="fas fa-sign-out-alt me-2"></i>Logout
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Risk Profile */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h6 className="mb-0">Your Risk Profile</h6>
            </Card.Header>
            <Card.Body>
              <div className="text-center">
                <Badge bg={getRiskColor(profile.risk_tolerance)} className="fs-6 mb-3">
                  {profile.risk_tolerance?.toUpperCase()} INVESTOR
                </Badge>
                <p className="small text-muted">
                  {profile.risk_tolerance === 'conservative' && 
                    'You prefer stable investments with lower returns but minimal risk. Focus on blue-chip stocks and bonds.'}
                  {profile.risk_tolerance === 'moderate' && 
                    'You balance risk and return, willing to accept some volatility for better returns. Diversified portfolio approach.'}
                  {profile.risk_tolerance === 'aggressive' && 
                    'You seek high returns and are comfortable with significant market volatility. Focus on growth stocks and emerging markets.'}
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;