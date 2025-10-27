import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, Alert, Spinner, Tabs, Tab } from 'react-bootstrap';
import { analysisService } from '../services/authService';
import Plot from 'react-plotly.js';

const Analysis = ({ user }) => {
  const [symbol, setSymbol] = useState('AAPL');
  const [analysisData, setAnalysisData] = useState(null);
  const [sectorPerformance, setSectorPerformance] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [realtimePrices, setRealtimePrices] = useState({});
  const [loading, setLoading] = useState(false);
  const [trainingModels, setTrainingModels] = useState(false);
  const [activeTab, setActiveTab] = useState('analysis');

  useEffect(() => {
    fetchSectorPerformance();
    fetchRecommendations();
    fetchRealtimePrices();
    
    // Set up interval for real-time prices
    const interval = setInterval(fetchRealtimePrices, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchRealtimePrices = async () => {
    try {
      const response = await analysisService.getRealtimePrices();
      setRealtimePrices(response.prices);
    } catch (error) {
      console.error('Error fetching real-time prices:', error);
    }
  };

  const fetchSectorPerformance = async () => {
    try {
      const response = await analysisService.getSectorPerformance();
      setSectorPerformance(response.sectors || []);
    } catch (error) {
      console.error('Error fetching sector performance:', error);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const response = await analysisService.getStockRecommendations();
      setRecommendations(response.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const analyzeStock = async () => {
    if (!symbol) return;

    setLoading(true);
    try {
      const response = await analysisService.getPredictions(symbol);
      setAnalysisData(response);
    } catch (error) {
      console.error('Error analyzing stock:', error);
      alert('Error analyzing stock. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const trainModels = async () => {
    setTrainingModels(true);
    try {
      await analysisService.trainModels();
      alert('AI models trained successfully!');
    } catch (error) {
      alert('Error training models: ' + error.message);
    } finally {
      setTrainingModels(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'bullish': return 'success';
      case 'bearish': return 'danger';
      default: return 'warning';
    }
  };

  const getRecommendationVariant = (recommendation) => {
    switch (recommendation) {
      case 'STRONG_BUY': return 'success';
      case 'BUY': return 'info';
      case 'HOLD': return 'warning';
      case 'SELL': return 'danger';
      default: return 'secondary';
    }
  };

  const getRecommendationText = (recommendation) => {
    switch (recommendation) {
      case 'STRONG_BUY': return 'Strong Buy';
      case 'BUY': return 'Buy';
      case 'HOLD': return 'Hold';
      case 'SELL': return 'Sell';
      default: return recommendation;
    }
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>AI Stock Analysis</h1>
              <p className="text-muted">
                Advanced AI-powered insights using LSTM predictions and real-time sentiment analysis
              </p>
            </div>
            <Button 
              variant="outline-primary" 
              onClick={trainModels}
              disabled={trainingModels}
            >
              {trainingModels ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Training AI Models...
                </>
              ) : (
                <>
                  <i className="fas fa-robot me-2"></i>
                  Train AI Models
                </>
              )}
            </Button>
          </div>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
        <Tab eventKey="analysis" title="📊 Stock Analysis">
          <Row>
            <Col md={8}>
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-chart-line me-2 text-primary"></i>
                    AI Stock Analysis
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Form>
                    <Row>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>
                            <strong>Stock Symbol</strong>
                          </Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter stock symbol (e.g., AAPL)"
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="d-flex align-items-end">
                        <Button 
                          variant="primary" 
                          onClick={analyzeStock}
                          disabled={loading}
                          className="w-100"
                        >
                          {loading ? (
                            <>
                              <Spinner animation="border" size="sm" className="me-2" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-brain me-2"></i>
                              Analyze with AI
                            </>
                          )}
                        </Button>
                      </Col>
                    </Row>
                  </Form>

                  {analysisData && (
                    <div className="mt-4">
                      {/* Stock Overview */}
                      <Row className="mb-4">
                        <Col md={6}>
                          <div className="d-flex align-items-center mb-3">
                            <h2 className="text-primary mb-0 me-3">${analysisData.current_price}</h2>
                            <Badge bg={getSentimentColor(analysisData.sentiment.label)} className="fs-6">
                              {analysisData.sentiment.label.toUpperCase()}
                            </Badge>
                          </div>
                          <div className="mb-2">
                            <strong>Symbol:</strong> {analysisData.symbol}
                          </div>
                          <div className="mb-2">
                            <strong>Sentiment Score:</strong> {analysisData.sentiment.score}
                          </div>
                          <div>
                            <strong>Confidence:</strong> {(analysisData.sentiment.confidence * 100).toFixed(1)}%
                          </div>
                        </Col>
                        <Col md={6}>
                          <Alert variant={analysisData.sentiment.label === 'bullish' ? 'success' : 
                                        analysisData.sentiment.label === 'bearish' ? 'danger' : 'warning'}>
                            <h6>
                              <i className="fas fa-robot me-2"></i>
                              AI Analysis
                            </h6>
                            <p className="mb-0">{analysisData.analysis}</p>
                          </Alert>
                        </Col>
                      </Row>

                      {/* Price Prediction Chart */}
                      <Card className="mb-4">
                        <Card.Header>
                          <h6 className="mb-0">
                            <i className="fas fa-wave-square me-2"></i>
                            LSTM Price Prediction (30 Days)
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <Plot
                            data={[
                              {
                                x: analysisData.historical_data.dates,
                                y: analysisData.historical_data.prices,
                                type: 'scatter',
                                mode: 'lines',
                                name: 'Historical Price',
                                line: { color: '#1f77b4', width: 2 }
                              },
                              {
                                x: analysisData.predictions.dates,
                                y: analysisData.predictions.prices,
                                type: 'scatter',
                                mode: 'lines+markers',
                                name: 'AI Prediction',
                                line: { color: '#ff7f0e', width: 2, dash: 'dash' }
                              }
                            ]}
                            layout={{
                              height: 400,
                              showlegend: true,
                              xaxis: { 
                                title: 'Date',
                                gridcolor: '#f0f0f0'
                              },
                              yaxis: { 
                                title: 'Price ($)',
                                gridcolor: '#f0f0f0'
                              },
                              plot_bgcolor: 'rgba(0,0,0,0)',
                              paper_bgcolor: 'rgba(0,0,0,0)',
                              margin: { t: 30 }
                            }}
                            config={{ 
                              displayModeBar: true,
                              displaylogo: false
                            }}
                          />
                        </Card.Body>
                      </Card>

                      {/* Technical Indicators */}
                      <Row>
                        <Col md={6}>
                          <Card>
                            <Card.Header>
                              <h6 className="mb-0">
                                <i className="fas fa-tachometer-alt me-2"></i>
                                Technical Indicators
                              </h6>
                            </Card.Header>
                            <Card.Body>
                              <table className="table table-sm table-borderless">
                                <tbody>
                                  <tr>
                                    <td><strong>SMA (20):</strong></td>
                                    <td>${analysisData.technical_indicators.sma_20}</td>
                                  </tr>
                                  <tr>
                                    <td><strong>SMA (50):</strong></td>
                                    <td>${analysisData.technical_indicators.sma_50}</td>
                                  </tr>
                                  <tr>
                                    <td><strong>RSI:</strong></td>
                                    <td>
                                      <Badge bg={
                                        analysisData.technical_indicators.rsi > 70 ? 'danger' :
                                        analysisData.technical_indicators.rsi < 30 ? 'success' : 'warning'
                                      }>
                                        {analysisData.technical_indicators.rsi}
                                        {analysisData.technical_indicators.rsi > 70 && ' (Overbought)'}
                                        {analysisData.technical_indicators.rsi < 30 && ' (Oversold)'}
                                      </Badge>
                                    </td>
                                  </tr>
                                  <tr>
                                    <td><strong>Support:</strong></td>
                                    <td>${analysisData.technical_indicators.support}</td>
                                  </tr>
                                  <tr>
                                    <td><strong>Resistance:</strong></td>
                                    <td>${analysisData.technical_indicators.resistance}</td>
                                  </tr>
                                  <tr>
                                    <td><strong>Volatility:</strong></td>
                                    <td>{analysisData.technical_indicators.volatility}%</td>
                                  </tr>
                                </tbody>
                              </table>
                            </Card.Body>
                          </Card>
                        </Col>
                        <Col md={6}>
                          <Card>
                            <Card.Header>
                              <h6 className="mb-0">
                                <i className="fas fa-comment-dots me-2"></i>
                                Sentiment Analysis
                              </h6>
                            </Card.Header>
                            <Card.Body className="text-center">
                              <div className="display-1 mb-3">
                                {analysisData.sentiment.score > 0.2 ? '🚀' : 
                                 analysisData.sentiment.score > 0 ? '📈' :
                                 analysisData.sentiment.score > -0.2 ? '➡️' : '📉'}
                              </div>
                              <h3 className={getSentimentColor(analysisData.sentiment.label)}>
                                {analysisData.sentiment.label.toUpperCase()}
                              </h3>
                              <div className="mb-3">
                                <strong>Sentiment Score: </strong>
                                {analysisData.sentiment.score > 0 ? '+' : ''}{analysisData.sentiment.score}
                              </div>
                              <div className="progress mb-2" style={{ height: '20px' }}>
                                <div 
                                  className={`progress-bar bg-${getSentimentColor(analysisData.sentiment.label)}`}
                                  style={{ 
                                    width: `${Math.abs(analysisData.sentiment.score) * 100}%` 
                                  }}
                                ></div>
                              </div>
                              <small className="text-muted">
                                Based on {analysisData.sentiment.news_count} news sources
                              </small>
                              
                              {analysisData.sentiment.news_samples && (
                                <div className="mt-3">
                                  <h6>Recent News:</h6>
                                  {analysisData.sentiment.news_samples.map((news, index) => (
                                    <div key={index} className="text-start small border-bottom pb-2 mb-2">
                                      <strong>{news.headline}</strong>
                                      <br />
                                      <small className="text-muted">{news.source} • {news.date}</small>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </Card.Body>
                          </Card>
                        </Col>
                      </Row>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            <Col md={4}>
              {/* Real-time Market Watch */}
              <Card className="mb-4 shadow-sm">
                <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <i className="fas fa-clock me-2 text-success"></i>
                    Live Market
                  </h5>
                  <Badge bg="success">
                    <i className="fas fa-circle me-1"></i> Live
                  </Badge>
                </Card.Header>
                <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {Object.entries(realtimePrices).map(([symbol, data]) => (
                    <div key={symbol} className="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                      <div>
                        <strong>{symbol}</strong>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold">${data.price?.toFixed(2) || '0.00'}</div>
                        <small className={data.change >= 0 ? 'text-success' : 'text-danger'}>
                          {data.change >= 0 ? '+' : ''}{data.change?.toFixed(2) || '0.00'} 
                          ({data.change_percent?.toFixed(2) || '0.00'}%)
                        </small>
                      </div>
                    </div>
                  ))}
                  {Object.keys(realtimePrices).length === 0 && (
                    <div className="text-center text-muted py-4">
                      <i className="fas fa-sync fa-spin me-2"></i>
                      Loading market data...
                    </div>
                  )}
                </Card.Body>
              </Card>

              {/* Sector Performance */}
              <Card className="mb-4 shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-chart-pie me-2 text-info"></i>
                    Sector Performance
                  </h5>
                </Card.Header>
                <Card.Body style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {sectorPerformance.map((sector, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                      <div>
                        <strong>{sector.name}</strong>
                      </div>
                      <div className="text-end">
                        <Badge bg={sector.performance >= 0 ? 'success' : 'danger'}>
                          {sector.performance >= 0 ? '+' : ''}{sector.performance}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {sectorPerformance.length === 0 && (
                    <div className="text-center text-muted py-3">
                      <i className="fas fa-sync fa-spin me-2"></i>
                      Loading sector data...
                    </div>
                  )}
                </Card.Body>
              </Card>

              {/* AI Recommendations */}
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-robot me-2 text-warning"></i>
                    AI Recommendations
                  </h5>
                </Card.Header>
                <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {recommendations.map((rec, index) => (
                    <div key={index} className="mb-3 p-2 border-bottom">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <strong className="h6">{rec.symbol}</strong>
                          <br />
                          <small className="text-muted">{rec.company_name}</small>
                        </div>
                        <Badge bg={getRecommendationVariant(rec.recommendation)}>
                          {getRecommendationText(rec.recommendation)}
                        </Badge>
                      </div>
                      <div className="small">
                        <strong>Target Price:</strong> ${rec.target_price?.toFixed(2)}
                        <br />
                        <strong>AI Confidence:</strong> {(rec.confidence * 100).toFixed(1)}%
                        <br />
                        <strong>Reason:</strong> {rec.reason}
                      </div>
                    </div>
                  ))}
                  {recommendations.length === 0 && (
                    <div className="text-center text-muted py-4">
                      <i className="fas fa-sync fa-spin me-2"></i>
                      Loading recommendations...
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="market" title="📈 Market Overview">
          <Row>
            <Col md={6}>
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-chart-bar me-2 text-primary"></i>
                    Market Summary
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <div className="text-center p-3 border rounded mb-3">
                        <div className="h4 text-success">+1.2%</div>
                        <small className="text-muted">S&P 500</small>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="text-center p-3 border rounded mb-3">
                        <div className="h4 text-danger">-0.8%</div>
                        <small className="text-muted">NASDAQ</small>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="text-center p-3 border rounded">
                        <div className="h4 text-success">+0.9%</div>
                        <small className="text-muted">DOW JONES</small>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="text-center p-3 border rounded">
                        <div className="h4 text-warning">+0.3%</div>
                        <small className="text-muted">RUSSELL 2000</small>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                    Market Alerts
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Alert variant="warning" className="d-flex align-items-center">
                    <i className="fas fa-info-circle me-2"></i>
                    High volatility detected in tech sector
                  </Alert>
                  <Alert variant="info" className="d-flex align-items-center">
                    <i className="fas fa-bullhorn me-2"></i>
                    Fed meeting scheduled for tomorrow
                  </Alert>
                  <Alert variant="success" className="d-flex align-items-center">
                    <i className="fas fa-arrow-up me-2"></i>
                    Earnings season starting next week
                  </Alert>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="portfolio" title="💼 Portfolio Insights">
          <Row>
            <Col md={8}>
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-chart-line me-2 text-success"></i>
                    AI Portfolio Analysis
                  </h5>
                </Card.Header>
                <Card.Body>
                  <div className="text-center py-5">
                    <i className="fas fa-chart-pie display-1 text-muted mb-3"></i>
                    <h4>Portfolio Analysis Coming Soon</h4>
                    <p className="text-muted">
                      Advanced AI-powered portfolio insights and optimization recommendations
                    </p>
                    <Button variant="outline-primary">
                      <i className="fas fa-rocket me-2"></i>
                      Enable Portfolio Tracking
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm">
                <Card.Header className="bg-white">
                  <h5 className="mb-0">
                    <i className="fas fa-lightbulb me-2 text-warning"></i>
                    Quick Tips
                  </h5>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <h6>💡 Diversify Your Portfolio</h6>
                    <small className="text-muted">
                      Spread investments across different sectors to minimize risk.
                    </small>
                  </div>
                  <div className="mb-3">
                    <h6>📊 Monitor Technical Indicators</h6>
                    <small className="text-muted">
                      RSI, moving averages, and support/resistance levels provide valuable insights.
                    </small>
                  </div>
                  <div className="mb-3">
                    <h6>🤖 Trust AI Recommendations</h6>
                    <small className="text-muted">
                      Our AI analyzes thousands of data points to provide accurate predictions.
                    </small>
                  </div>
                  <div>
                    <h6>⏰ Regular Analysis</h6>
                    <small className="text-muted">
                      Analyze your stocks regularly to stay ahead of market trends.
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default Analysis