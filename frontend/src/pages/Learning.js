import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, ProgressBar, Badge, Modal, Form, Alert } from 'react-bootstrap';
import { learningService } from '../services/authService';

const Learning = ({ user }) => {
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);

  useEffect(() => {
    fetchLearningModules();
  }, []);

  const fetchLearningModules = async () => {
    try {
      // Mock learning modules data
      const mockModules = [
        {
          id: 1,
          title: 'Stock Market Fundamentals',
          content: `
            <h3>Understanding the Stock Market</h3>
            <p>The stock market is a platform where investors buy and sell shares of publicly traded companies. It serves as a vital component of a free-market economy.</p>
            
            <h4>Key Concepts:</h4>
            <ul>
              <li><strong>Stocks:</strong> Represent ownership in a company</li>
              <li><strong>Shares:</strong> Units of stock</li>
              <li><strong>Market Capitalization:</strong> Total value of company's outstanding shares</li>
              <li><strong>Dividends:</strong> Company profits shared with shareholders</li>
            </ul>
            
            <h4>How the Market Works:</h4>
            <p>When you buy a stock, you become a partial owner of that company. Stock prices fluctuate based on supply and demand, company performance, and economic factors.</p>
          `,
          module_type: 'article',
          difficulty: 'beginner',
          duration: 30,
          progress: 100,
          completed: true,
          quiz_questions: [
            {
              question: "What does owning a stock represent?",
              options: [
                "Owning a small piece of the company",
                "Lending money to the company", 
                "Being an employee of the company",
                "Managing the company"
              ],
              correct: 0
            },
            {
              question: "What is market capitalization?",
              options: [
                "The location of the stock exchange",
                "Total value of all company shares",
                "Number of company employees",
                "Annual company revenue"
              ],
              correct: 1
            }
          ]
        },
        {
          id: 2,
          title: 'Technical Analysis Basics',
          content: `
            <h3>Technical Analysis Fundamentals</h3>
            <p>Technical analysis involves studying historical market data, primarily price and volume, to forecast future price movements.</p>
            
            <h4>Key Principles:</h4>
            <ul>
              <li>Market action discounts everything</li>
              <li>Prices move in trends</li>
              <li>History tends to repeat itself</li>
            </ul>
            
            <h4>Common Chart Types:</h4>
            <ul>
              <li><strong>Line Charts:</strong> Simple price tracking</li>
              <li><strong>Bar Charts:</strong> Show open, high, low, close</li>
              <li><strong>Candlestick Charts:</strong> Visual representation of price action</li>
            </ul>
            
            <h4>Basic Patterns:</h4>
            <ul>
              <li>Support and Resistance</li>
              <li>Trend Lines</li>
              <li>Head and Shoulders</li>
              <li>Double Tops/Bottoms</li>
            </ul>
          `,
          module_type: 'video',
          difficulty: 'intermediate',
          duration: 45,
          progress: 75,
          completed: false,
          quiz_questions: [
            {
              question: "What is the main focus of technical analysis?",
              options: [
                "Company financial statements",
                "Historical price and volume data",
                "Economic indicators",
                "Management team quality"
              ],
              correct: 1
            }
          ]
        },
        {
          id: 3,
          title: 'Fundamental Analysis',
          content: `
            <h3>Analyzing Company Fundamentals</h3>
            <p>Fundamental analysis involves evaluating a company's financial health and intrinsic value.</p>
            
            <h4>Key Metrics:</h4>
            <ul>
              <li><strong>P/E Ratio:</strong> Price-to-Earnings ratio</li>
              <li><strong>EPS:</strong> Earnings Per Share</li>
              <li><strong>ROE:</strong> Return on Equity</li>
              <li><strong>Debt-to-Equity Ratio:</strong> Financial leverage</li>
            </ul>
            
            <h4>Financial Statements:</h4>
            <ul>
              <li>Income Statement</li>
              <li>Balance Sheet</li>
              <li>Cash Flow Statement</li>
            </ul>
          `,
          module_type: 'article',
          difficulty: 'intermediate',
          duration: 40,
          progress: 50,
          completed: false,
          quiz_questions: []
        },
        {
          id: 4,
          title: 'Risk Management Strategies',
          content: `
            <h3>Managing Investment Risk</h3>
            <p>Risk management is crucial for long-term investment success. Learn how to protect your capital while seeking returns.</p>
            
            <h4>Key Strategies:</h4>
            <ul>
              <li><strong>Diversification:</strong> Spread investments across different assets</li>
              <li><strong>Position Sizing:</strong> Determine how much to invest in each position</li>
              <li><strong>Stop-Loss Orders:</strong> Automatic sell orders at predetermined prices</li>
              <li><strong>Asset Allocation:</strong> Divide portfolio among different asset classes</li>
            </ul>
          `,
          module_type: 'article',
          difficulty: 'intermediate',
          duration: 25,
          progress: 25,
          completed: false,
          quiz_questions: []
        },
        {
          id: 5,
          title: 'Options Trading Basics',
          content: `
            <h3>Introduction to Options</h3>
            <p>Options are financial derivatives that give the right to buy or sell assets at specific prices.</p>
            
            <h4>Types of Options:</h4>
            <ul>
              <li><strong>Calls:</strong> Right to buy at strike price</li>
              <li><strong>Puts:</strong> Right to sell at strike price</li>
            </ul>
            
            <h4>Basic Strategies:</h4>
            <ul>
              <li>Covered Calls</li>
              <li>Protective Puts</li>
              <li>Straddles</li>
              <li>Spreads</li>
            </ul>
          `,
          module_type: 'video',
          difficulty: 'advanced',
          duration: 50,
          progress: 0,
          completed: false,
          quiz_questions: []
        }
      ];
      
      setModules(mockModules);
    } catch (error) {
      console.error('Error fetching learning modules:', error);
    }
  };

  const openModule = (module) => {
    setSelectedModule(module);
    setShowModuleModal(true);
  };

  const startQuiz = (module) => {
    setSelectedModule(module);
    setQuizAnswers({});
    setQuizScore(null);
    setShowQuizModal(true);
  };

  const submitQuiz = () => {
    if (!selectedModule?.quiz_questions) return;
    
    let score = 0;
    selectedModule.quiz_questions.forEach((question, index) => {
      if (quizAnswers[index] === question.correct) {
        score++;
      }
    });
    
    const percentage = (score / selectedModule.quiz_questions.length) * 100;
    setQuizScore(percentage);
  };

  const getDifficultyVariant = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'secondary';
    }
  };

  const getModuleTypeIcon = (type) => {
    switch (type) {
      case 'video': return 'fas fa-play-circle';
      case 'article': return 'fas fa-file-alt';
      case 'quiz': return 'fas fa-question-circle';
      default: return 'fas fa-book';
    }
  };

  const overallProgress = modules.length > 0 
    ? modules.reduce((sum, module) => sum + module.progress, 0) / modules.length 
    : 0;

  const completedModules = modules.filter(module => module.completed).length;

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h1>Learning Center</h1>
          <p className="text-muted">Master stock market investing from basics to advanced strategies</p>
        </Col>
      </Row>

      {/* Progress Overview */}
      <Row className="mt-4">
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Overall Learning Progress</h5>
                <span className="text-muted">
                  {completedModules} of {modules.length} modules completed
                </span>
              </div>
              <ProgressBar 
                now={overallProgress} 
                label={`${Math.round(overallProgress)}%`} 
                className="mb-2"
                style={{ height: '20px' }}
              />
              <small className="text-muted">
                Continue learning to unlock advanced investment strategies and improve your trading skills.
              </small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="bg-primary text-white text-center shadow-sm">
            <Card.Body>
              <h2>{Math.round(overallProgress)}%</h2>
              <p className="mb-0">Course Completion</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Learning Modules */}
      <Row className="mt-4">
        <Col>
          <h4>Available Courses</h4>
          <Row>
            {modules.map((module) => (
              <Col md={6} lg={4} key={module.id} className="mb-4">
                <Card className="h-100 shadow-sm module-card">
                  <Card.Body className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Badge bg={getDifficultyVariant(module.difficulty)}>
                        {module.difficulty}
                      </Badge>
                      <i className={`${getModuleTypeIcon(module.module_type)} text-muted`}></i>
                    </div>
                    
                    <Card.Title className="h6">{module.title}</Card.Title>
                    <Card.Text className="small text-muted flex-grow-1">
                      {module.content.replace(/<[^>]*>/g, '').substring(0, 100)}...
                    </Card.Text>
                    
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">
                          {module.duration} min • {module.module_type}
                        </small>
                        {module.completed && (
                          <Badge bg="success" className="ms-2">Completed</Badge>
                        )}
                      </div>
                      
                      <ProgressBar 
                        now={module.progress} 
                        className="mb-3"
                        variant={module.progress === 100 ? 'success' : 'primary'}
                      />
                      
                      <div className="d-grid gap-2">
                        <Button
                          variant={module.completed ? "outline-success" : "primary"}
                          size="sm"
                          onClick={() => openModule(module)}
                        >
                          {module.completed ? 'Review' : 'Start Learning'}
                        </Button>
                        {module.quiz_questions && module.quiz_questions.length > 0 && (
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => startQuiz(module)}
                          >
                            Take Quiz
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>

      {/* Module Detail Modal */}
      <Modal show={showModuleModal} onHide={() => setShowModuleModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{selectedModule?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {selectedModule && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Badge bg={getDifficultyVariant(selectedModule.difficulty)}>
                  {selectedModule.difficulty}
                </Badge>
                <span className="text-muted">
                  {selectedModule.duration} minutes • {selectedModule.module_type}
                </span>
              </div>
              
              <div 
                className="learning-content"
                dangerouslySetInnerHTML={{ __html: selectedModule.content }}
              />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModuleModal(false)}>
            Close
          </Button>
          {selectedModule?.quiz_questions && selectedModule.quiz_questions.length > 0 && (
            <Button variant="info" onClick={() => { setShowModuleModal(false); startQuiz(selectedModule); }}>
              Take Quiz
            </Button>
          )}
          <Button variant="success">
            Mark as Completed
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Quiz Modal */}
      <Modal show={showQuizModal} onHide={() => setShowQuizModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Quiz: {selectedModule?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {quizScore === null ? (
            <div>
              <p className="mb-4">Test your knowledge with this quiz. Select the correct answers for each question.</p>
              
              {selectedModule?.quiz_questions?.map((question, index) => (
                <div key={index} className="mb-4 p-3 border rounded">
                  <h6>Question {index + 1}: {question.question}</h6>
                  <Form>
                    {question.options.map((option, optionIndex) => (
                      <Form.Check
                        key={optionIndex}
                        type="radio"
                        id={`q${index}_o${optionIndex}`}
                        name={`question_${index}`}
                        label={option}
                        checked={quizAnswers[index] === optionIndex}
                        onChange={() => setQuizAnswers({...quizAnswers, [index]: optionIndex})}
                        className="mb-2"
                      />
                    ))}
                  </Form>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center">
              <div className={`display-4 ${quizScore >= 70 ? 'text-success' : 'text-danger'} mb-3`}>
                {quizScore}%
              </div>
              <h4>{quizScore >= 70 ? 'Congratulations! 🎉' : 'Keep Learning! 📚'}</h4>
              <p>
                {quizScore >= 70 
                  ? 'You passed the quiz! Well done on mastering this topic.'
                  : 'You need more practice. Review the material and try again.'
                }
              </p>
              <p>You scored {quizScore}% on this quiz.</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {quizScore === null ? (
            <>
              <Button variant="secondary" onClick={() => setShowQuizModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={submitQuiz}>
                Submit Quiz
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={() => setShowQuizModal(false)}>
              Close
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Learning;