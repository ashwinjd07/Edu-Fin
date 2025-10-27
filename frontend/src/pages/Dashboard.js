import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { portfolioService, analysisService, marketService } from '../services/authService';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = ({ user, realTimeData }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [sectorPerformance, setSectorPerformance] = useState([]);
  const [realtimeStocks, setRealtimeStocks] = useState({});
  const [loading, setLoading] = useState(true);
  const [marketTrend, setMarketTrend] = useState('neutral');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    // Update with real-time data
    if (realTimeData.stocks) {
      setRealtimeStocks(realTimeData.stocks);
      updateMarketTrend(realTimeData.stocks);
    }
  }, [realTimeData]);

  const fetchDashboardData = async () => {
    try {
      const [dashboardResponse, sectorResponse, realtimeResponse] = await Promise.all([
        marketService.getUserDashboard(),
        analysisService.getSectorPerformance(),
        analysisService.getRealtimePrices(['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA'])
      ]);
      
      setDashboardData(dashboardResponse);
      setSectorPerformance(sectorResponse.sectors || []);
      setRealtimeStocks(realtimeResponse.prices || {});
      updateMarketTrend(realtimeResponse.prices || {});
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data as fallback
      setDashboardData(getMockDashboardData());
      setSectorPerformance(getMockSectorPerformance());
    } finally {
      setLoading(false);
    }
  };

  const updateMarketTrend = (stocks) => {
    if (Object.keys(stocks).length === 0) return;
    
    const changes = Object.values(stocks).map(stock => stock.change_percent || 0);
    const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
    
    if (avgChange > 0.5) setMarketTrend('bullish');
    else if (avgChange < -0.5) setMarketTrend('bearish');
    else setMarketTrend('neutral');
  };

  const getMarketTrendVariant = () => {
    switch (marketTrend) {
      case 'bullish': return 'success';
      case 'bearish': return 'danger';
      default: return 'warning';
    }
  };

  const getMarketTrendIcon = () => {
    switch (marketTrend) {
      case 'bullish': return '📈';
      case 'bearish': return '📉';
      default: return '➡️';
    }
  };

  // Chart data for portfolio performance
  const portfolioChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Portfolio Value',
        data: [10000, 10500, 9800, 11200, 10800, 11500],
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const portfolioChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: '6-Month Performance'
      }
    },
    scales: {
      y: {
        beginAtZero: false
      }
    }
  };

  // Sector allocation chart
  const sectorChartData = {
    labels: ['Technology', 'Healthcare', 'Finance', 'Energy', 'Other'],
    datasets: [
      {
        data: [40, 25, 20, 10, 5],
        backgroundColor: [
          '#FF6B6B',
          '#4ECDC4',
          '#45B7D1',
          '#FFA07A',
          '#98D8C8'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Welcome Section with Real-time Market Status */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>Welcome back, {user?.username}! 👋</h1>
              <p className="text-muted">Real-time market insights and portfolio overview</p>
            </div>
            <Badge bg={getMarketTrendVariant()} className="fs-6">
              {getMarketTrendIcon()} Market: {marketTrend.toUpperCase()}
            </Badge>
          </div>
        </Col>
      </Row>

      {/* Real-time Alerts */}
      {realTimeData.stocks && (
        <Row className="mb-3">
          <Col>
            <Alert variant="info" className="py-2">
              <div className="d-flex justify-content-between align-items-center">
                <small>
                  <strong>Live Updates:</strong> Real-time data streaming active
                </small>
                <Badge bg="success" className="p-1">
                  <i className="fas fa-circle me-1" style={{ fontSize: '6px' }}></i>
                  LIVE
                </Badge>
              </div>
            </Alert>
          </Col>
        </Row>
      )}

      {/* Quick Stats with Real-time Updates */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-primary mb-2">
                <i className="fas fa-wallet fa-2x"></i>
              </div>
              <h4>${dashboardData?.user_stats?.total_investment?.toLocaleString() || '10,000'}</h4>
              <p className="text-muted mb-0">Total Investment</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-success mb-2">
                <i className="fas fa-chart-line fa-2x"></i>
              </div>
              <h4 className="text-success">
                +{dashboardData?.portfolio_summary?.[0]?.return_percentage?.toFixed(2) || '5.00'}%
              </h4>
              <p className="text-muted mb-0">Total Return</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-info mb-2">
                <i className="fas fa-portrait fa-2x"></i>
              </div>
              <h4>{dashboardData?.user_stats?.total_portfolios || '1'}</h4>
              <p className="text-muted mb-0">Portfolios</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-warning mb-2">
                <i className="fas fa-trophy fa-2x"></i>
              </div>
              <h4>Beginner</h4>
              <p className="text-muted mb-0">Investor Level</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={8}>
          {/* Portfolio Performance Chart */}
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Portfolio Performance</h5>
              <small className="text-muted">Real-time</small>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Line data={portfolioChartData} options={portfolioChartOptions} />
              </div>
            </Card.Body>
          </Card>

          {/* Real-time Stock Ticker */}
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Live Market Watch</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex overflow-auto pb-2">
                {Object.entries(realtimeStocks).map(([symbol, data]) => (
                  <div key={symbol} className="text-center me-4" style={{ minWidth: '100px' }}>
                    <div className="fw-bold">{symbol}</div>
                    <div className="fs-5">${data.price?.toFixed(2) || '0.00'}</div>
                    <div className={data.change_percent >= 0 ? 'text-success' : 'text-danger'}>
                      {data.change_percent >= 0 ? '+' : ''}{data.change_percent?.toFixed(2) || '0.00'}%
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Sector Performance */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Sector Performance</h5>
            </Card.Header>
            <Card.Body>
              {sectorPerformance.map((sector, index) => (
                <div key={index} className="d-flex justify-content-between align-items-center mb-3 p-2 border-bottom">
                  <div>
                    <h6 className="mb-1">{sector.sector}</h6>
                    <small className="text-muted">{sector.stocks_count} stocks</small>
                  </div>
                  <div className="text-end">
                    <div className={sector.performance >= 0 ? 'text-success' : 'text-danger'}>
                      <strong>{sector.performance >= 0 ? '+' : ''}{sector.performance}%</strong>
                    </div>
                    <small className="text-muted">Vol: {(sector.avg_volume / 1000000).toFixed(1)}M</small>
                  </div>
                </div>
              ))}
              <Link to="/analysis" className="btn btn-outline-info w-100">
                Detailed Analysis
              </Link>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          {/* Quick Actions */}
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Link to="/analysis" className="btn btn-primary">
                  <i className="fas fa-robot me-2"></i>AI Stock Analysis
                </Link>
                <Link to="/simulator" className="btn btn-success">
                  <i className="fas fa-gamepad me-2"></i>Trading Simulator
                </Link>
                <Link to="/learning" className="btn btn-info">
                  <i className="fas fa-graduation-cap me-2"></i>Learning Center
                </Link>
                <Link to="/portfolio" className="btn btn-warning">
                  <i className="fas fa-chart-pie me-2"></i>My Portfolio
                </Link>
              </div>
            </Card.Body>
          </Card>

          {/* Portfolio Allocation */}
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Portfolio Allocation</h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '200px' }}>
                <Doughnut data={sectorChartData} options={{ maintainAspectRatio: false }} />
              </div>
            </Card.Body>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Recent Activity</h5>
            </Card.Header>
            <Card.Body>
              {dashboardData?.recent_transactions?.length > 0 ? (
                dashboardData.recent_transactions.slice(0, 5).map((transaction, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                    <div>
                      <strong>{transaction.symbol}</strong>
                      <br />
                      <small className={`badge bg-${transaction.type === 'BUY' ? 'success' : 'danger'}`}>
                        {transaction.type}
                      </small>
                    </div>
                    <div className="text-end">
                      <div>${transaction.price}</div>
                      <small className="text-muted">{transaction.quantity} shares</small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted text-center">No recent transactions</p>
              )}
              <Link to="/portfolio" className="btn btn-outline-secondary w-100 mt-2">
                View All Transactions
              </Link>
            </Card.Body>
          </Card>

          {/* AI Insights */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">AI Insights</h5>
            </Card.Header>
            <Card.Body>
              <div className="alert alert-info">
                <strong>📈 Bullish Trend Detected</strong>
                <p className="mb-0 small">Technology sector showing strong momentum based on LSTM analysis.</p>
              </div>
              <div className="alert alert-warning">
                <strong>💡 Learning Opportunity</strong>
                <p className="mb-0 small">Complete risk management module to improve your strategy.</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

// Mock data fallback
const getMockDashboardData = () => ({
  portfolio_summary: [
    { id: 1, name: 'Main Portfolio', total_value: 10500, return_percentage: 5.0 }
  ],
  recent_transactions: [
    { symbol: 'AAPL', type: 'BUY', quantity: 10, price: 150, total: 1500, timestamp: new Date().toISOString() },
    { symbol: 'MSFT', type: 'BUY', quantity: 5, price: 350, total: 1750, timestamp: new Date().toISOString() }
  ],
  user_stats: {
    total_portfolios: 1,
    total_investment: 10000,
    active_trades: 5
  }
});

const getMockSectorPerformance = () => [
  { sector: 'Technology', performance: 2.5, stocks_count: 15, avg_volume: 25000000 },
  { sector: 'Healthcare', performance: 1.8, stocks_count: 12, avg_volume: 18000000 },
  { sector: 'Finance', performance: 0.9, stocks_count: 10, avg_volume: 15000000 },
  { sector: 'Energy', performance: -0.5, stocks_count: 8, avg_volume: 12000000 }
];

export default Dashboard;