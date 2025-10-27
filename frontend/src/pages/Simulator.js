import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Badge, Alert } from 'react-bootstrap';
import { simulatorService } from '../services/authService';

const Simulator = ({ user }) => {
  const [portfolio, setPortfolio] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [tradeType, setTradeType] = useState('BUY');
  const [tradeData, setTradeData] = useState({ symbol: '', quantity: '', price: '' });
  const [availableStocks, setAvailableStocks] = useState([]);

  useEffect(() => {
    initializeSimulator();
    loadAvailableStocks();
  }, []);

  const initializeSimulator = async () => {
    // Mock simulator data
    const mockPortfolio = {
      id: 1,
      name: 'Simulator Portfolio',
      initial_balance: 100000,
      current_balance: 100000,
      cash_balance: 100000,
      total_return: 0,
      total_return_percentage: 0
    };

    const mockHoldings = [];
    const mockTransactions = [];

    setPortfolio(mockPortfolio);
    setHoldings(mockHoldings);
    setTransactions(mockTransactions);
  };

  const loadAvailableStocks = () => {
    const stocks = [
      { symbol: 'AAPL', name: 'Apple Inc.', price: 185.32, change: 2.34, sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft', price: 378.85, change: 1.56, sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet', price: 138.42, change: 0.89, sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon', price: 155.18, change: -0.45, sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.42, change: 3.21, sector: 'Automotive' },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 485.09, change: 4.67, sector: 'Technology' },
      { symbol: 'JNJ', name: 'Johnson & Johnson', price: 157.89, change: -0.23, sector: 'Healthcare' },
      { symbol: 'JPM', name: 'JPMorgan Chase', price: 172.34, change: 0.89, sector: 'Finance' }
    ];
    setAvailableStocks(stocks);
  };

  const executeTrade = () => {
    if (!tradeData.symbol || !tradeData.quantity) {
      alert('Please fill in all fields');
      return;
    }

    const stock = availableStocks.find(s => s.symbol === tradeData.symbol);
    if (!stock) {
      alert('Stock not found');
      return;
    }

    const quantity = parseInt(tradeData.quantity);
    const price = stock.price;
    const totalAmount = quantity * price;

    if (tradeType === 'BUY') {
      if (totalAmount > portfolio.cash_balance) {
        alert('Insufficient funds');
        return;
      }

      // Update portfolio
      const newPortfolio = {
        ...portfolio,
        cash_balance: portfolio.cash_balance - totalAmount,
        current_balance: portfolio.current_balance - totalAmount
      };

      // Update or add holding
      const existingHolding = holdings.find(h => h.symbol === tradeData.symbol);
      let newHoldings;
      if (existingHolding) {
        newHoldings = holdings.map(h => 
          h.symbol === tradeData.symbol 
            ? {
                ...h,
                quantity: h.quantity + quantity,
                average_price: ((h.quantity * h.average_price) + totalAmount) / (h.quantity + quantity)
              }
            : h
        );
      } else {
        newHoldings = [
          ...holdings,
          {
            symbol: tradeData.symbol,
            company_name: stock.name,
            quantity: quantity,
            average_price: price,
            current_price: price,
            sector: stock.sector
          }
        ];
      }

      // Add transaction
      const newTransaction = {
        id: transactions.length + 1,
        symbol: tradeData.symbol,
        type: 'BUY',
        quantity: quantity,
        price: price,
        total: totalAmount,
        timestamp: new Date().toISOString()
      };

      setPortfolio(newPortfolio);
      setHoldings(newHoldings);
      setTransactions([newTransaction, ...transactions]);

    } else { // SELL
      const existingHolding = holdings.find(h => h.symbol === tradeData.symbol);
      if (!existingHolding || existingHolding.quantity < quantity) {
        alert('Insufficient shares to sell');
        return;
      }

      // Update portfolio
      const newPortfolio = {
        ...portfolio,
        cash_balance: portfolio.cash_balance + totalAmount,
        current_balance: portfolio.current_balance + totalAmount
      };

      // Update holdings
      let newHoldings;
      if (existingHolding.quantity === quantity) {
        newHoldings = holdings.filter(h => h.symbol !== tradeData.symbol);
      } else {
        newHoldings = holdings.map(h =>
          h.symbol === tradeData.symbol
            ? { ...h, quantity: h.quantity - quantity }
            : h
        );
      }

      // Add transaction
      const newTransaction = {
        id: transactions.length + 1,
        symbol: tradeData.symbol,
        type: 'SELL',
        quantity: quantity,
        price: price,
        total: totalAmount,
        timestamp: new Date().toISOString()
      };

      setPortfolio(newPortfolio);
      setHoldings(newHoldings);
      setTransactions([newTransaction, ...transactions]);
    }

    setShowTradeModal(false);
    setTradeData({ symbol: '', quantity: '', price: '' });
  };

  const calculateTotalValue = () => {
    if (!portfolio) return 0;
    const stocksValue = holdings.reduce((sum, holding) => sum + (holding.quantity * holding.current_price), 0);
    return stocksValue + portfolio.cash_balance;
  };

  const calculateTotalReturn = () => {
    const totalValue = calculateTotalValue();
    return totalValue - portfolio.initial_balance;
  };

  const calculateTotalReturnPercentage = () => {
    return (calculateTotalReturn() / portfolio.initial_balance) * 100;
  };

  if (!portfolio) return <div>Loading simulator...</div>;

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>Trading Simulator</h1>
              <p className="text-muted">Practice trading with $100,000 virtual money</p>
            </div>
            <Badge bg="info" className="fs-6">
              Virtual Money: ${portfolio.cash_balance.toLocaleString()}
            </Badge>
          </div>
        </Col>
      </Row>

      {/* Portfolio Summary */}
      <Row className="mt-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h4 className="text-primary">${calculateTotalValue().toLocaleString()}</h4>
              <p className="text-muted mb-0">Portfolio Value</p>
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
          {/* Available Stocks */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Available Stocks</h5>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => { setTradeType('BUY'); setShowTradeModal(true); }}
              >
                <i className="fas fa-plus me-1"></i>New Trade
              </Button>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Company</th>
                    <th>Price</th>
                    <th>Change</th>
                    <th>Sector</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {availableStocks.map((stock, index) => (
                    <tr key={index}>
                      <td><strong>{stock.symbol}</strong></td>
                      <td>{stock.name}</td>
                      <td>${stock.price.toFixed(2)}</td>
                      <td className={stock.change >= 0 ? 'text-success' : 'text-danger'}>
                        {stock.change >= 0 ? '+' : ''}{stock.change}%
                      </td>
                      <td>
                        <Badge bg="secondary">{stock.sector}</Badge>
                      </td>
                      <td>
                        <Button
                          variant="outline-success"
                          size="sm"
                          className="me-1"
                          onClick={() => {
                            setTradeType('BUY');
                            setTradeData({ symbol: stock.symbol, quantity: '', price: stock.price });
                            setShowTradeModal(true);
                          }}
                        >
                          Buy
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => {
                            setTradeType('SELL');
                            setTradeData({ symbol: stock.symbol, quantity: '', price: stock.price });
                            setShowTradeModal(true);
                          }}
                        >
                          Sell
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {/* Current Holdings */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">My Holdings</h5>
            </Card.Header>
            <Card.Body>
              {holdings.length > 0 ? (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Quantity</th>
                      <th>Avg Price</th>
                      <th>Current Price</th>
                      <th>Investment</th>
                      <th>Current Value</th>
                      <th>P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((holding, index) => {
                      const investment = holding.quantity * holding.average_price;
                      const currentValue = holding.quantity * holding.current_price;
                      const pnl = currentValue - investment;
                      const pnlPercent = (pnl / investment) * 100;
                      
                      return (
                        <tr key={index}>
                          <td>
                            <strong>{holding.symbol}</strong>
                            <br />
                            <small className="text-muted">{holding.company_name}</small>
                          </td>
                          <td>{holding.quantity}</td>
                          <td>${holding.average_price.toFixed(2)}</td>
                          <td>${holding.current_price.toFixed(2)}</td>
                          <td>${investment.toFixed(2)}</td>
                          <td>${currentValue.toFixed(2)}</td>
                          <td className={pnl >= 0 ? 'text-success' : 'text-danger'}>
                            ${pnl.toFixed(2)} ({pnlPercent.toFixed(2)}%)
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <i className="fas fa-chart-line fa-3x text-muted mb-3"></i>
                  <h5>No holdings yet</h5>
                  <p className="text-muted">Start trading to build your portfolio!</p>
                  <Button 
                    variant="primary"
                    onClick={() => { setTradeType('BUY'); setShowTradeModal(true); }}
                  >
                    Make Your First Trade
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Transaction History */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Trade History</h5>
            </Card.Header>
            <Card.Body>
              {transactions.length > 0 ? (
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
                        <td>{new Date(transaction.timestamp).toLocaleString()}</td>
                        <td><strong>{transaction.symbol}</strong></td>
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
              ) : (
                <p className="text-muted text-center">No transactions yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          {/* Quick Trade Panel */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Quick Trade</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Action</Form.Label>
                  <Form.Select 
                    value={tradeType}
                    onChange={(e) => setTradeType(e.target.value)}
                  >
                    <option value="BUY">Buy</option>
                    <option value="SELL">Sell</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Stock Symbol</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., AAPL"
                    value={tradeData.symbol}
                    onChange={(e) => setTradeData({...tradeData, symbol: e.target.value.toUpperCase()})}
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

                <Button 
                  variant={tradeType === 'BUY' ? 'success' : 'danger'}
                  className="w-100"
                  onClick={() => setShowTradeModal(true)}
                >
                  Preview {tradeType} Order
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {/* Portfolio Allocation */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Portfolio Allocation</h5>
            </Card.Header>
            <Card.Body>
              {holdings.length > 0 ? (
                <>
                  {holdings.map((holding, index) => {
                    const value = holding.quantity * holding.current_price;
                    const totalValue = calculateTotalValue();
                    const percentage = (value / totalValue) * 100;
                    
                    return (
                      <div key={index} className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span>{holding.symbol}</span>
                          <span>{percentage.toFixed(1)}%</span>
                        </div>
                        <ProgressBar 
                          now={percentage} 
                          variant={index % 2 === 0 ? 'primary' : 'info'}
                        />
                      </div>
                    );
                  })}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span>Cash</span>
                      <span>{((portfolio.cash_balance / calculateTotalValue()) * 100).toFixed(1)}%</span>
                    </div>
                    <ProgressBar now={(portfolio.cash_balance / calculateTotalValue()) * 100} variant="success" />
                  </div>
                </>
              ) : (
                <p className="text-muted text-center">No holdings to display</p>
              )}
            </Card.Body>
          </Card>

          {/* Trading Tips */}
          <Card className="mt-4 shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Trading Tips</h5>
            </Card.Header>
            <Card.Body>
              <Alert variant="info" className="small">
                <strong>💡 Start Small</strong>
                <p className="mb-1">Begin with small positions to test your strategies</p>
              </Alert>
              <Alert variant="warning" className="small">
                <strong>📊 Diversify</strong>
                <p className="mb-1">Spread your investments across different sectors</p>
              </Alert>
              <Alert variant="success" className="small">
                <strong>📈 Learn from Trades</strong>
                <p className="mb-0">Analyze both winning and losing trades to improve</p>
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Trade Confirmation Modal */}
      <Modal show={showTradeModal} onHide={() => setShowTradeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm {tradeType} Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>You are about to {tradeType.toLowerCase()} <strong>{tradeData.quantity}</strong> shares of <strong>{tradeData.symbol}</strong>.</p>
          <p>Price: <strong>${tradeData.price || availableStocks.find(s => s.symbol === tradeData.symbol)?.price || '0'}</strong></p>
          <p>Total Amount: <strong>${(tradeData.quantity * (tradeData.price || availableStocks.find(s => s.symbol === tradeData.symbol)?.price || 0)).toFixed(2)}</strong></p>
          
          {tradeType === 'BUY' && (
            <Alert variant="info">
              <i className="fas fa-info-circle me-2"></i>
              Available Cash: ${portfolio.cash_balance.toLocaleString()}
            </Alert>
          )}
          
          <Alert variant="warning">
            <i className="fas fa-exclamation-triangle me-2"></i>
            This is a simulation trade using virtual money.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTradeModal(false)}>
            Cancel
          </Button>
          <Button 
            variant={tradeType === 'BUY' ? 'success' : 'danger'}
            onClick={executeTrade}
          >
            Confirm {tradeType}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Simulator;