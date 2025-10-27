from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from app.utils.data_fetcher import DataFetcher
import os
import random
from datetime import datetime, timedelta

home = Blueprint('home', __name__)

@home.route('/market-data', methods=['GET'])
def get_market_data():
    """Get market data for home page"""
    try:
        # Sample sector performance data
        sectors = [
            {'name': 'Technology', 'performance': random.uniform(-2, 5), 'color': '#FF6B6B'},
            {'name': 'Healthcare', 'performance': random.uniform(-1, 4), 'color': '#4ECDC4'},
            {'name': 'Finance', 'performance': random.uniform(-1.5, 3.5), 'color': '#45B7D1'},
            {'name': 'Energy', 'performance': random.uniform(-3, 6), 'color': '#FFA07A'},
            {'name': 'Consumer', 'performance': random.uniform(-1, 2.5), 'color': '#98D8C8'},
            {'name': 'Infrastructure', 'performance': random.uniform(-0.5, 4), 'color': '#F7DC6F'}
        ]
        
        # Trending stocks
        trending_stocks = [
            {'symbol': 'AAPL', 'name': 'Apple Inc.', 'price': 185.32, 'change': 2.34, 'sector': 'Technology'},
            {'symbol': 'MSFT', 'name': 'Microsoft', 'price': 378.85, 'change': 1.56, 'sector': 'Technology'},
            {'symbol': 'JNJ', 'name': 'Johnson & Johnson', 'price': 157.89, 'change': -0.45, 'sector': 'Healthcare'},
            {'symbol': 'JPM', 'name': 'JPMorgan Chase', 'price': 172.34, 'change': 0.89, 'sector': 'Finance'},
            {'symbol': 'TSLA', 'name': 'Tesla Inc.', 'price': 248.42, 'change': 3.21, 'sector': 'Automotive'},
            {'symbol': 'NVDA', 'name': 'NVIDIA Corp.', 'price': 485.09, 'change': 4.67, 'sector': 'Technology'}
        ]
        
        # Market news
        market_news = [
            {
                'title': 'Federal Reserve Holds Interest Rates Steady',
                'summary': 'The Federal Reserve maintained interest rates while signaling potential cuts later this year.',
                'date': '2024-01-15',
                'impact': 'market'
            },
            {
                'title': 'Tech Stocks Rally on AI Optimism',
                'summary': 'Technology companies surge as AI investments show promising returns.',
                'date': '2024-01-14',
                'impact': 'sector'
            },
            {
                'title': 'Healthcare Sector Shows Strong Growth',
                'summary': 'Pharmaceutical and biotech stocks outperform market expectations.',
                'date': '2024-01-13',
                'impact': 'sector'
            }
        ]
        
        return jsonify({
            'sectors': sectors,
            'trending_stocks': trending_stocks,
            'market_news': market_news,
            'market_status': 'open',
            'last_updated': datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@home.route('/dashboard-data', methods=['GET'])
@login_required
def get_dashboard_data():
    """Get personalized dashboard data"""
    try:
        from app.models import Portfolio, Transaction
        
        # Portfolio summary
        portfolios = Portfolio.query.filter_by(user_id=current_user.id).all()
        portfolio_summary = []
        
        for portfolio in portfolios:
            total_value = portfolio.current_balance
            for holding in portfolio.holdings:
                total_value += holding.quantity * holding.current_price
            
            portfolio_summary.append({
                'id': portfolio.id,
                'name': portfolio.name,
                'total_value': total_value,
                'return_percentage': ((total_value - portfolio.initial_balance) / portfolio.initial_balance) * 100
            })
        
        # Recent transactions
        recent_transactions = Transaction.query.filter_by(user_id=current_user.id)\
            .order_by(Transaction.timestamp.desc())\
            .limit(5)\
            .all()
        
        transactions_data = []
        for transaction in recent_transactions:
            transactions_data.append({
                'symbol': transaction.symbol,
                'type': transaction.transaction_type,
                'quantity': transaction.quantity,
                'price': transaction.price,
                'total': transaction.total_amount,
                'timestamp': transaction.timestamp.isoformat()
            })
        
        # Sector allocation
        sector_allocation = {}
        for portfolio in portfolios:
            for holding in portfolio.holdings:
                sector = holding.sector or 'Other'
                value = holding.quantity * holding.current_price
                sector_allocation[sector] = sector_allocation.get(sector, 0) + value
        
        return jsonify({
            'portfolio_summary': portfolio_summary,
            'recent_transactions': transactions_data,
            'sector_allocation': sector_allocation,
            'user_stats': {
                'total_portfolios': len(portfolios),
                'total_investment': sum(p.initial_balance for p in portfolios),
                'active_trades': Transaction.query.filter_by(user_id=current_user.id).count()
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500