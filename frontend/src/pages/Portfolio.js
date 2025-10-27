import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { portfolioService } from '../services/authService';
import { analysisService } from '../services/authService';
import Plot from 'react-plotly.js';
import io from 'socket.io-client';

const Portfolio = ({ user }) => {
  const [portfolio, setPortfolio] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [tradeType, setTradeType] = useState('BUY');
  const [tradeData, setTradeData] = useState({ symbol: '', quantity: '', price: '' });
  const [realtimePrices, setRealtimePrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [performanceChart, setPerformanceChart] = useState(null);

  useEffect(() => {
    fetchPortfolioData();
    setupWebSocket();
    
    // Fetch real-time prices initially
    fetchRealtimePrices();
    
    // Set up interval for price updates
    const priceInterval = setInterval(fetchRealtimePrices, 5000);
    
    return () => {
      clearInterval(priceInterval);
      if (window.socket) {
        window.socket.disconnect();
      }
    };
  }, []);

  const setupWebSocket = () => {
    // Connect to WebSocket for real-time updates
    const socket = io('http://localhost:5000');
    window.socket = socket;

    socket.on('connect', () => {
      console.log('✅ Connected to real-time server');
    });

    socket.on('stock_updates', (data) => {
      console.log('📈 Real-time stock update:', data);
      setRealtimePrices(data);
      updateHoldingsWithRealTimeData(data);
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from real-time server');
    });
  };

  const fetchRealtimePrices = async () => {
    try {
      const response = await analysisService.getRealtimePrices();
      setRealtimePrices(response.prices);
    } catch (error) {
      console.error('Error fetching real-time prices:', error);
    }
  };

  const updateHoldingsWithRealTimeData = (priceData) => {
    setHoldings(prevHoldings => 
      prevHoldings.map(holding => {
        if (priceData[holding.symbol]) {
          return {
            ...holding,
            current_price: priceData[holding.symbol].price,
            change: priceData[holding.symbol].change,
            change_percent: priceData[holding.symbol].change_percent
          };
        }
        return holding;
      })
    );
  };

  const fetchPortfolioData = async () => {
    try {
      // For demo, using portfolio ID 1
      const response = await portfolioService.getPortfolio(1);
      setPortfolio(response.portfolio);
      setHoldings(response.holdings || []);
      
      // Mock transactions data
      setTransactions([
        {
          id: 1,
          symbol: 'AAPL',
          company_name: 'Apple Inc.',
          type: 'BUY',
          quantity: 10,
          price: 150.00,
          total: 1500.00,
          timestamp: '2024-01-15T10:30:00Z'
        },
        {
          id: 2,
          symbol: 'MSFT',
          company_name: 'Microsoft Corporation',
          type: 'BUY',
          quantity: 5,
          price: 350.00,
          total: 1750.00,
          timestamp: '2024-01-14T14:20:00Z'
        },
        {
          id: 3,
          symbol: 'TSLA',
          company_name: 'Tesla Inc.',
          type: 'BUY',
          quantity: 3,
          price: 240.00,
          total: 720.00,
          timestamp: '2024-01-13T09:15:00Z'
        }
      ]);

      // Generate performance chart data
      generatePerformanceChart(response.holdings || []);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePerformanceChart = (holdingsData) => {
    if (holdingsData.length === 0) return;

    const symbols = holdingsData.map(h => h.symbol);
    const quantities = holdingsData.map(h => h.quantity);
    const currentValues = holdingsData.map(h => h.quantity * h.current_price);
    const investments = holdingsData.map(h => h.quantity * h.average_price);
    const profits = currentValues.map((value, index) => value - investments[index]);

    setPerformanceChart({
      data: [
        {
          type: 'bar',
          x: symbols,
          y: currentValues,
          name: 'Current Value',
          marker: { color: '#007bff' }
        },
        {
          type: 'bar',
          x: symbols,
          y: investments,
          name: 'Investment',
          marker: { color: '#6c757d' }
        }
      ],
      layout: {
        title: 'Portfolio Holdings Value',
        barmode: 'group',
        height: 400
      }
    });
  };

  const calculateTotalValue = () => {
    if (!portfolio) return 0;
    const stocksValue = holdings.reduce((sum, holding) => {
      const realtimePrice = realtimePrices[holding.symbol]?.price || holding.current_price;
      return sum + (holding.quantity * realtimePrice);
    }, 0);
    return stocksValue + (portfolio.cash_balance || 0);
  };

  const calculateTotalReturn = () => {
    const totalValue = calculateTotalValue();
    return totalValue - (portfolio?.initial_balance || 0);
  };

  const calculateTotalReturnPercentage = () => {
    return (calculateTotalReturn() / portfolio.initial_balance) * 100;
  };

  const executeTrade = async () => {
    if (!tradeData.symbol || !tradeData.quantity) {
      alert('Please fill in all fields');
      return;
    }

    try {
      if (tradeType === 'BUY') {
        await portfolioService.buyStock(1, tradeData);
      } else {
        await portfolioService.sellStock(1, tradeData);
      }

      // Refresh portfolio data
      fetchPortfolioData();
      setShowTradeModal(false);
      setTradeData({ symbol: '', quantity: '', price: '' });
      
      alert(`✅ ${tradeType} order for ${tradeData.quantity} shares of ${tradeData.symbol} executed successfully!`);
    } catch (error) {
      alert(`❌ Trade execution failed: ${error.message}`);
    }
  };

  const getCurrentPrice = (holding) => {
    return realtimePrices[holding.symbol]?.price || holding.current_price;
  };

  const getPriceChange = (holding) => {
    return realtimePrices[holding.symbol]?.change || 0;
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading portfolio data...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h1>My Portfolio</h1>
          <p className="text-muted">Real-time portfolio tracking and management</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => { setTradeType('BUY'); setShowTradeModal(true); }}>
            <i className="fas fa-plus me-2"></i>New Trade
          </Button>
        </Col>
      </Row>

      {/* Portfolio Summary */}
      <Row className="mt-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h4 className="text-primary">${calculateTotalValue().toLocaleString()}</h4>
              <p className="text-muted mb-0">Total Portfolio Value</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h4 className={calculateTotalReturn() >= 0 ? 'text-success' : 'text-danger'}>
                ${calculateTotalReturn().toLocaleString()}
              </h4>
              <p className="text-muted mb-0">Total P&L</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h4 className={calculateTotalReturnPercentage() >= 0 ? 'text-success' : 'text-danger'}>
                {calculateTotalReturnPercentage().toFixed(2)}%
              </h4>
              <p className="text-muted mb-0">Return %</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h4 className="text-warning">{holdings.length}</h4>
              <p className="text-muted mb-0">Stocks Held</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={8}>
          {/* Performance Chart */}
          {performanceChart && (
            <Card className="shadow-sm mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Portfolio Performance</h5>
              </Card.Header>
              <Card.Body>
                <Plot
                  data={performanceChart.data}
                  layout={performanceChart.layout}
                  config={{ displayModeBar: true }}
                />
              </Card.Body>
            </Card>
          )}

          {/* Current Holdings */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Current Holdings</h5>
              <Badge bg="info" className="fs-6">
                <i className="fas fa-sync-alt me-1"></i> Live
              </Badge>
            </Card.Header>
            <Card.Body>
              {holdings.length > 0 ? (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Quantity</th>
                      <th>Avg Price</th>
                      <th>Current Price</th>
                      <th>Value</th>
                      <th>P&L</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((holding, index) => {
                      const currentPrice = getCurrentPrice(holding);
                      const priceChange = getPriceChange(holding);
                      const currentValue = holding.quantity * currentPrice;
                      const investment = holding.quantity * holding.average_price;
                      const pnl = currentValue - investment;
                      const pnlPercent = (pnl / investment) * 100;
                      
                      return (
                        <tr key={index}>
                          <td>
                            <div>
                              <strong>{holding.symbol}</strong>
                              <br />
                              <small className="text-muted">{holding.company_name}</small>
                            </div>
                          </td>
                          <td>{holding.quantity}</td>
                          <td>${holding.average_price.toFixed(2)}</td>
                          <td>
                            <div>
                              <strong>${currentPrice.toFixed(2)}</strong>
                              {priceChange !== 0 && (
                                <small className={priceChange >= 0 ? 'text-success ms-1' : 'text-danger ms-1'}>
                                  {priceChange >= 0 ? '↗' : '↘'} {Math.abs(priceChange).toFixed(2)}
                                </small>
                              )}
                            </div>
                          </td>
                          <td>${currentValue.toFixed(2)}</td>
                          <td className={pnl >= 0 ? 'text-success' : 'text-danger'}>
                            <strong>
                              ${pnl.toFixed(2)} ({pnlPercent.toFixed(2)}%)
                            </strong>
                          </td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => {
                                setTradeType('SELL');
                                setTradeData({
                                  symbol: holding.symbol,
                                  quantity: holding.quantity,
                                  price: currentPrice
                                });
                                setShowTradeModal(true);
                              }}
                            >
                              Sell
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <i className="fas fa-chart-pie fa-3x text-muted mb-3"></i>
                  <h5>No holdings yet</h5>
                  <p className="text-muted">Start by buying your first stock!</p>
                  <Button variant="primary" onClick={() => { setTradeType('BUY'); setShowTradeModal(true); }}>
                    Make First Trade
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Transaction History */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Transaction History</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Stock</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{new Date(transaction.timestamp).toLocaleDateString()}</td>
                      <td>
                        <strong>{transaction.symbol}</strong>
                        <br />
                        <small className="text-muted">{transaction.company_name}</small>
                      </td>
                      <td>
                        <Badge bg={transaction.type === 'BUY' ? 'success' : 'danger'}>
                          {transaction.type}
                        </Badge>
                      </td>
                      <td>{transaction.quantity}</td>
                      <td>${transaction.price.toFixed(2)}</td>
                      <td>${transaction.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          {/* Real-time Market Data */}
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Market Watch</h5>
              <Badge bg="success" className="fs-6">
                <i className="fas fa-circle me-1"></i> Live
              </Badge>
            </Card.Header>
            <Card.Body style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {Object.entries(realtimePrices).slice(0, 8).map(([symbol, data]) => (
                <div key={symbol} className="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                  <div>
                    <strong>{symbol}</strong>
                  </div>
                  <div className="text-end">
                    <div>${data.price?.toFixed(2) || '0.00'}</div>
                    <small className={data.change >= 0 ? 'text-success' : 'text-danger'}>
                      {data.change >= 0 ? '+' : ''}{data.change?.toFixed(2) || '0.00'} 
                      ({data.change_percent?.toFixed(2) || '0.00'}%)
                    </small>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>

          {/* Portfolio Allocation */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Portfolio Allocation</h5>
            </Card.Header>
            <Card.Body>
              {holdings.length > 0 ? (
                <>
                  {holdings.map((holding, index) => {
                    const currentPrice = getCurrentPrice(holding);
                    const value = holding.quantity * currentPrice;
                    const totalValue = calculateTotalValue();
                    const percentage = (value / totalValue) * 100;
                    
                    return (
                      <div key={index} className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span>{holding.symbol}</span>
                          <span>{percentage.toFixed(1)}%</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div 
                            className="progress-bar" 
                            style={{ 
                              width: `${percentage}%`,
                              backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                            }}
                          ></div>
                        </div>
                        <small className="text-muted">
                          ${value.toFixed(2)} • {holding.quantity} shares
                        </small>
                      </div>
                    );
                  })}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span>Cash</span>
                      <span>{((portfolio.cash_balance / calculateTotalValue()) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="progress" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-success" 
                        style={{ width: `${(portfolio.cash_balance / calculateTotalValue()) * 100}%` }}
                      ></div>
                    </div>
                    <small className="text-muted">
                      ${portfolio.cash_balance?.toFixed(2) || '0.00'}
                    </small>
                  </div>
                </>
              ) : (
                <p className="text-muted text-center">No holdings to display</p>
              )}
            </Card.Body>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Portfolio Stats</h5>
            </Card.Header>
            <Card.Body>
              <div className="row text-center">
                <div className="col-6 mb-3">
                  <div className="text-primary fs-4">{holdings.length}</div>
                  <small className="text-muted">Stocks</small>
                </div>
                <div className="col-6 mb-3">
                  <div className={calculateTotalReturn() >= 0 ? 'text-success fs-4' : 'text-danger fs-4'}>
                    {calculateTotalReturn() >= 0 ? '+' : ''}{calculateTotalReturnPercentage().toFixed(1)}%
                  </div>
                  <small className="text-muted">Return</small>
                </div>
                <div className="col-6">
                  <div className="text-info fs-4">{transactions.length}</div>
                  <small className="text-muted">Trades</small>
                </div>
                <div className="col-6">
                  <div className="text-warning fs-4">
                    {holdings.filter(h => {
                      const currentPrice = getCurrentPrice(h);
                      return currentPrice > h.average_price;
                    }).length}
                  </div>
                  <small className="text-muted">Winning</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Trade Modal */}
      <Modal show={showTradeModal} onHide={() => setShowTradeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`fas fa-${tradeType === 'BUY' ? 'shopping-cart text-success' : 'money-bill-wave text-danger'} me-2`}></i>
            {tradeType} Order
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Stock Symbol</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., AAPL"
                value={tradeData.symbol}
                onChange={(e) => setTradeData({...tradeData, symbol: e.target.value.toUpperCase()})}
                disabled={tradeType === 'SELL'}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                placeholder="Number of shares"
                value={tradeData.quantity}
                onChange={(e) => setTradeData({...tradeData, quantity: e.target.value})}
              />
            </Form.Group>

            {tradeData.symbol && realtimePrices[tradeData.symbol] && (
              <Alert variant="info">
                <strong>Current Price:</strong> ${realtimePrices[tradeData.symbol].price?.toFixed(2)}<br />
                <strong>Estimated Total:</strong> ${(tradeData.quantity * realtimePrices[tradeData.symbol].price).toFixed(2)}
              </Alert>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTradeModal(false)}>
            Cancel
          </Button>
          <Button 
            variant={tradeType === 'BUY' ? 'success' : 'danger'}
            onClick={executeTrade}
          >
            <i className={`fas fa-${tradeType === 'BUY' ? 'check' : 'exclamation-triangle'} me-1`}></i>
            Confirm {tradeType}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Portfolio;