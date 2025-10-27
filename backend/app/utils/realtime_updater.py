import threading
import time
import random
import json
from datetime import datetime
from app.models import StockData, Holding
from app import db

class RealTimeUpdater:
    def __init__(self, socketio):
        self.socketio = socketio
        self.running = False
        self.thread = None
        
        # Sample stock data for real-time simulation
        self.stocks = {
            'AAPL': {'price': 185.32, 'change': 0, 'volume': 0},
            'MSFT': {'price': 378.85, 'change': 0, 'volume': 0},
            'GOOGL': {'price': 138.42, 'change': 0, 'volume': 0},
            'AMZN': {'price': 155.18, 'change': 0, 'volume': 0},
            'TSLA': {'price': 248.42, 'change': 0, 'volume': 0},
            'NVDA': {'price': 485.09, 'change': 0, 'volume': 0},
            'JNJ': {'price': 157.89, 'change': 0, 'volume': 0},
            'JPM': {'price': 172.34, 'change': 0, 'volume': 0}
        }
    
    def start(self):
        """Start the real-time updater"""
        self.running = True
        self.thread = threading.Thread(target=self._update_loop, daemon=True)
        self.thread.start()
        print("🔄 Real-time stock updater started")
    
    def stop(self):
        """Stop the real-time updater"""
        self.running = False
        if self.thread:
            self.thread.join()
    
    def _update_loop(self):
        """Main update loop for real-time data"""
        while self.running:
            try:
                self._update_stock_prices()
                self._broadcast_updates()
                time.sleep(2)  # Update every 2 seconds
            except Exception as e:
                print(f"Error in real-time updater: {e}")
                time.sleep(5)
    
    def _update_stock_prices(self):
        """Update stock prices with realistic fluctuations"""
        for symbol, data in self.stocks.items():
            # Generate realistic price movement (-0.5% to +0.5%)
            change_percent = random.uniform(-0.005, 0.005)
            new_price = data['price'] * (1 + change_percent)
            
            # Ensure price doesn't go too low
            new_price = max(new_price, data['price'] * 0.8)
            
            # Update stock data
            data['change'] = new_price - data['price']
            data['price'] = round(new_price, 2)
            data['volume'] = random.randint(1000000, 50000000)
            data['last_updated'] = datetime.utcnow().isoformat()
    
    def _broadcast_updates(self):
        """Broadcast updates to connected clients"""
        try:
            # Broadcast stock updates
            stock_updates = {
                symbol: {
                    'price': data['price'],
                    'change': round(data['change'], 2),
                    'change_percent': round((data['change'] / (data['price'] - data['change'])) * 100, 2),
                    'volume': data['volume'],
                    'timestamp': data.get('last_updated', datetime.utcnow().isoformat())
                }
                for symbol, data in self.stocks.items()
            }
            
            self.socketio.emit('stock_updates', stock_updates)
            
            # Update holdings in database
            self._update_holdings_prices()
            
        except Exception as e:
            print(f"Error broadcasting updates: {e}")
    
    def _update_holdings_prices(self):
        """Update current prices in holdings table"""
        try:
            with self.socketio.app.app_context():
                holdings = Holding.query.all()
                for holding in holdings:
                    if holding.symbol in self.stocks:
                        holding.current_price = self.stocks[holding.symbol]['price']
                
                db.session.commit()
        except Exception as e:
            print(f"Error updating holdings: {e}")
            db.session.rollback()
    
    def get_current_prices(self):
        """Get current stock prices"""
        return {
            symbol: {
                'price': data['price'],
                'change': data['change'],
                'change_percent': round((data['change'] / (data['price'] - data['change'])) * 100, 2),
                'volume': data['volume']
            }
            for symbol, data in self.stocks.items()
        }