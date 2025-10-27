from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Portfolio, Transaction, Holding
from app.utils.data_fetcher import DataFetcher
from datetime import datetime
import os

simulator = Blueprint('simulator', __name__)
data_fetcher = DataFetcher(
    alpha_vantage_key=os.getenv('ALPHA_VANTAGE_API_KEY'),
    finnhub_key=os.getenv('FINNHUB_API_KEY')
)

@simulator.route('/create', methods=['POST'])
@login_required
def create_simulator_portfolio():
    """Create a new simulator portfolio"""
    data = request.get_json()
    
    # Check if user already has a simulator portfolio
    existing_simulator = Portfolio.query.filter_by(
        user_id=current_user.id,
        name='Simulator Portfolio'
    ).first()
    
    if existing_simulator:
        return jsonify({'error': 'Simulator portfolio already exists'}), 400
    
    portfolio = Portfolio(
        user_id=current_user.id,
        name='Simulator Portfolio',
        initial_balance=float(data.get('initial_balance', 100000.0)),
        current_balance=float(data.get('initial_balance', 100000.0)),
        is_simulator=True
    )
    
    db.session.add(portfolio)
    db.session.commit()
    
    return jsonify({
        'message': 'Simulator portfolio created successfully',
        'portfolio': {
            'id': portfolio.id,
            'name': portfolio.name,
            'initial_balance': portfolio.initial_balance,
            'current_balance': portfolio.current_balance
        }
    })

@simulator.route('/portfolio', methods=['GET'])
@login_required
def get_simulator_portfolio():
    """Get user's simulator portfolio"""
    portfolio = Portfolio.query.filter_by(
        user_id=current_user.id,
        name='Simulator Portfolio'
    ).first()
    
    if not portfolio:
        return jsonify({'error': 'Simulator portfolio not found'}), 404
    
    # Update current prices and calculate portfolio value
    total_value = 0
    holdings_data = []
    
    for holding in portfolio.holdings:
        try:
            current_price_data = data_fetcher.get_current_price(holding.symbol)
            current_price = current_price_data['price']
            holding_value = holding.quantity * current_price
            total_value += holding_value
            
            holdings_data.append({
                'symbol': holding.symbol,
                'quantity': holding.quantity,
                'average_price': holding.average_price,
                'current_price': current_price,
                'total_value': holding_value,
                'profit_loss': holding_value - (holding.quantity * holding.average_price),
                'profit_loss_percentage': ((current_price - holding.average_price) / holding.average_price) * 100
            })
        except Exception as e:
            continue
    
    cash_balance = portfolio.current_balance
    portfolio_total = total_value + cash_balance
    
    return jsonify({
        'portfolio': {
            'id': portfolio.id,
            'name': portfolio.name,
            'initial_balance': portfolio.initial_balance,
            'current_balance': portfolio_total,
            'cash_balance': cash_balance,
            'invested_value': total_value,
            'total_return': portfolio_total - portfolio.initial_balance,
            'total_return_percentage': ((portfolio_total - portfolio.initial_balance) / portfolio.initial_balance) * 100
        },
        'holdings': holdings_data
    })

@simulator.route('/buy', methods=['POST'])
@login_required
def simulator_buy():
    """Execute buy order in simulator"""
    data = request.get_json()
    
    portfolio = Portfolio.query.filter_by(
        user_id=current_user.id,
        name='Simulator Portfolio'
    ).first()
    
    if not portfolio:
        return jsonify({'error': 'Simulator portfolio not found'}), 404
    
    symbol = data['symbol'].upper()
    quantity = int(data['quantity'])
    
    # Get current price
    try:
        current_price_data = data_fetcher.get_current_price(symbol)
        current_price = current_price_data['price']
    except Exception as e:
        return jsonify({'error': f'Error fetching price for {symbol}'}), 400
    
    total_cost = quantity * current_price
    
    # Check if enough balance
    if portfolio.current_balance < total_cost:
        return jsonify({'error': 'Insufficient balance'}), 400
    
    # Update portfolio balance
    portfolio.current_balance -= total_cost
    
    # Check if holding exists
    holding = Holding.query.filter_by(portfolio_id=portfolio.id, symbol=symbol).first()
    
    if holding:
        # Update existing holding
        new_quantity = holding.quantity + quantity
        new_avg_price = ((holding.quantity * holding.average_price) + total_cost) / new_quantity
        
        holding.quantity = new_quantity
        holding.average_price = new_avg_price
        holding.current_price = current_price
    else:
        # Create new holding
        holding = Holding(
            portfolio_id=portfolio.id,
            symbol=symbol,
            quantity=quantity,
            average_price=current_price,
            current_price=current_price
        )
        db.session.add(holding)
    
    # Record transaction
    transaction = Transaction(
        user_id=current_user.id,
        portfolio_id=portfolio.id,
        symbol=symbol,
        transaction_type='BUY',
        quantity=quantity,
        price=current_price,
        total_amount=total_cost
    )
    db.session.add(transaction)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Buy order executed successfully',
        'transaction': {
            'symbol': symbol,
            'quantity': quantity,
            'price': current_price,
            'total_amount': total_cost
        }
    })

@simulator.route('/sell', methods=['POST'])
@login_required
def simulator_sell():
    """Execute sell order in simulator"""
    data = request.get_json()
    
    portfolio = Portfolio.query.filter_by(
        user_id=current_user.id,
        name='Simulator Portfolio'
    ).first()
    
    if not portfolio:
        return jsonify({'error': 'Simulator portfolio not found'}), 404
    
    symbol = data['symbol'].upper()
    quantity = int(data['quantity'])
    
    # Check if holding exists and has enough quantity
    holding = Holding.query.filter_by(portfolio_id=portfolio.id, symbol=symbol).first()
    
    if not holding or holding.quantity < quantity:
        return jsonify({'error': 'Insufficient shares to sell'}), 400
    
    # Get current price
    try:
        current_price_data = data_fetcher.get_current_price(symbol)
        current_price = current_price_data['price']
    except Exception as e:
        return jsonify({'error': f'Error fetching price for {symbol}'}), 400
    
    total_amount = quantity * current_price
    
    # Update portfolio balance
    portfolio.current_balance += total_amount
    
    # Update holding
    if holding.quantity == quantity:
        db.session.delete(holding)
    else:
        holding.quantity -= quantity
        holding.current_price = current_price
    
    # Record transaction
    transaction = Transaction(
        user_id=current_user.id,
        portfolio_id=portfolio.id,
        symbol=symbol,
        transaction_type='SELL',
        quantity=quantity,
        price=current_price,
        total_amount=total_amount
    )
    db.session.add(transaction)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Sell order executed successfully',
        'transaction': {
            'symbol': symbol,
            'quantity': quantity,
            'price': current_price,
            'total_amount': total_amount
        }
    })

@simulator.route('/transactions', methods=['GET'])
@login_required
def get_simulator_transactions():
    """Get simulator transaction history"""
    portfolio = Portfolio.query.filter_by(
        user_id=current_user.id,
        name='Simulator Portfolio'
    ).first()
    
    if not portfolio:
        return jsonify({'error': 'Simulator portfolio not found'}), 404
    
    transactions = Transaction.query.filter_by(portfolio_id=portfolio.id)\
        .order_by(Transaction.timestamp.desc())\
        .limit(50)\
        .all()
    
    transactions_data = []
    for transaction in transactions:
        transactions_data.append({
            'id': transaction.id,
            'symbol': transaction.symbol,
            'type': transaction.transaction_type,
            'quantity': transaction.quantity,
            'price': transaction.price,
            'total_amount': transaction.total_amount,
            'timestamp': transaction.timestamp.isoformat()
        })
    
    return jsonify({'transactions': transactions_data})
