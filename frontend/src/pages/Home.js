import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Home = ({ user }) => {
  return (
    <Container>
      {/* Hero Section */}
      <Row className="py-5 mb-4 bg-primary text-white rounded">
        <Col>
          <div className="text-center">
            <h1 className="display-4 fw-bold mb-4">Welcome to EduFin</h1>
            <p className="lead mb-4 fs-5">
              Your intelligent investment learning platform combining AI-powered analysis, 
              comprehensive education, and risk-free trading simulation.
            </p>
            {!user ? (
              <div>
                <Link to="/register" className="btn btn-light btn-lg me-3">
                  Get Started Free
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">
                  Login
                </Link>
              </div>
            ) : (
              <Link to="/dashboard" className="btn btn-light btn-lg">
                Go to Dashboard
              </Link>
            )}
          </div>
        </Col>
      </Row>

      {/* Features Section */}
      <Row className="mb-5">
        <Col>
          <h2 className="text-center mb-4">Why Choose EduFin?</h2>
          <Row>
            <Col md={4} className="mb-4">
              <Card className="h-100 text-center border-0 shadow-sm">
                <Card.Body className="p-4">
                  <div className="feature-icon mb-3">
                    <i className="fas fa-robot fa-3x text-primary"></i>
                  </div>
                  <Card.Title>AI-Powered Insights</Card.Title>
                  <Card.Text>
                    Get intelligent stock predictions using advanced LSTM models and 
                    real-time sentiment analysis to make informed investment decisions.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4} className="mb-4">
              <Card className="h-100 text-center border-0 shadow-sm">
                <Card.Body className="p-4">
                  <div className="feature-icon mb-3">
                    <i className="fas fa-graduation-cap fa-3x text-success"></i>
                  </div>
                  <Card.Title>Comprehensive Learning</Card.Title>
                  <Card.Text>
                    Master stock market investing with structured courses, 
                    interactive quizzes, and real-world case studies from basics to advanced strategies.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4} className="mb-4">
              <Card className="h-100 text-center border-0 shadow-sm">
                <Card.Body className="p-4">
                  <div className="feature-icon mb-3">
                    <i className="fas fa-chart-line fa-3x text-info"></i>
                  </div>
                  <Card.Title>Risk-Free Trading</Card.Title>
                  <Card.Text>
                    Practice trading with virtual money in our realistic simulator. 
                    Test strategies, learn from mistakes, and build confidence without financial risk.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* How It Works */}
      <Row className="mb-5">
        <Col>
          <h2 className="text-center mb-4">How EduFin Works</h2>
          <Row className="text-center">
            <Col md={3} className="mb-4">
              <div className="step-number mb-3">1</div>
              <h5>Learn & Educate</h5>
              <p className="text-muted">Complete interactive courses and master investment fundamentals</p>
            </Col>
            <Col md={3} className="mb-4">
              <div className="step-number mb-3">2</div>
              <h5>Analyze with AI</h5>
              <p className="text-muted">Get AI-powered stock insights and predictions</p>
            </Col>
            <Col md={3} className="mb-4">
              <div className="step-number mb-3">3</div>
              <h5>Practice Trading</h5>
              <p className="text-muted">Test strategies in our risk-free trading simulator</p>
            </Col>
            <Col md={3} className="mb-4">
              <div className="step-number mb-3">4</div>
              <h5>Track Portfolio</h5>
              <p className="text-muted">Monitor your investments and track performance</p>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* CTA Section */}
      {!user && (
        <Row className="py-4 bg-light rounded">
          <Col className="text-center">
            <h3 className="mb-3">Ready to Start Your Investment Journey?</h3>
            <p className="lead mb-4">Join thousands of learners mastering the stock market with EduFin</p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Home;