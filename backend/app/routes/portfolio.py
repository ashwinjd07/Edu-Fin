
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Portfolio, Holding, Transaction
from app.utils.data_fetcher import DataFetcher
from datetime import datetime
import os

portfolio = Blueprint('portfolio', __name__)
data_fetcher = DataFetcher(
    alpha_vantage_key=os.getenv('ALPHA_VANTAGE_API_KEY'),
    finnhub_key=os.getenv('FINNHUB_API_KEY')
)

@portfolio.route('/create', methods=['POST'])
@login_required
def create_portfolio():
    data = request.get_json()
    
    portfolio = Portfolio(
        user_id=current_user.id,
        name=data.get('name', 'Main Portfolio'),
        initial_balance=float(data.get('initial_balance', 10000.0)),
        current_balance=float(data.get('initial_balance', 10000.0))
    )
    
    db.session.add(portfolio)
    db.session.commit()
    
    return jsonify({
        'message': 'Portfolio created successfully',
        'portfolio': {
            'id': portfolio.id,
            'name': portfolio.name,
            'initial_balance': portfolio.initial_balance,
            'current_balance': portfolio.current_balance
        }
    })

@portfolio.route('/<int:portfolio_id>', methods=['GET'])
@login_required
def get_portfolio(portfolio_id):
    portfolio = Portfolio.query.filter_by(id=portfolio_id, user_id=current_user.id).first_or_404()
    
    # Update current prices
    total_value = 0
    holdings_data = []
    
    for holding in portfolio.holdings:
        current_price = data_fetcher.get_current_price(holding.symbol)['price']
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
    
    # Update portfolio balance
    cash_balance = portfolio.current_balance - total_value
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

@portfolio.route('/<int:portfolio_id>/buy', methods=['POST'])
@login_required
def buy_stock(portfolio_id):
    data = request.get_json()
    portfolio = Portfolio.query.filter_by(id=portfolio_id, user_id=current_user.id).first_or_404()
    
    symbol = data['symbol'].upper()
    quantity = int(data['quantity'])
    
    # Get current price
    current_price_data = data_fetcher.get_current_price(symbol)
    current_price = current_price_data['price']
    
    total_cost = quantity * current_price
    
    # Check if enough balance
    if portfolio.current_balance < total_cost:
        return jsonify({'error': 'Insufficient balance'}), 400
    
    # Update portfolio balance
    portfolio.current_balance -= total_cost
    
    # Check if holding exists
    holding = Holding.query.filter_by(portfolio_id=portfolio_id, symbol=symbol).first()
    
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
            portfolio_id=portfolio_id,
            symbol=symbol,
            quantity=quantity,
            average_price=current_price,
            current_price=current_price
        )
        db.session.add(holding)
    
    # Record transaction
    transaction = Transaction(
        user_id=current_user.id,
        portfolio_id=portfolio_id,
        symbol=symbol,
        transaction_type='BUY',
        quantity=quantity,
        price=current_price,
        total_amount=total_cost
    )
    db.session.add(transaction)
    
    db.session.commit()
    
    return jsonify({'message': 'Stock purchased successfully'})

@portfolio.route('/<int:portfolio_id>/sell', methods=['POST'])
@login_required
def sell_stock(portfolio_id):
    data = request.get_json()
    portfolio = Portfolio.query.filter_by(id=portfolio_id, user_id=current_user.id).first_or_404()
    
    symbol = data['symbol'].upper()
    quantity = int(data['quantity'])
    
    # Check if holding exists and has enough quantity
    holding = Holding.query.filter_by(portfolio_id=portfolio_id, symbol=symbol).first()
    
    if not holding or holding.quantity < quantity:
        return jsonify({'error': 'Insufficient shares to sell'}), 400
    
    # Get current price
    current_price_data = data_fetcher.get_current_price(symbol)
    current_price = current_price_data['price']
    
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
        portfolio_id=portfolio_id,
        symbol=symbol,
        transaction_type='SELL',
        quantity=quantity,
        price=current_price,
        total_amount=total_amount
    )
    db.session.add(transaction)
    
    db.session.commit()
    
    return jsonify({'message': 'Stock sold successfully'})