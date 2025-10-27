
import requests
import pandas as pd
from datetime import datetime, timedelta
import os

class DataFetcher:
    def __init__(self, alpha_vantage_key, finnhub_key):
        self.alpha_vantage_key = alpha_vantage_key
        self.finnhub_key = finnhub_key
    
    def get_current_price(self, symbol):
        """Get current stock price"""
        url = "https://www.alphavantage.co/query"
        params = {
            'function': 'GLOBAL_QUOTE',
            'symbol': symbol,
            'apikey': self.alpha_vantage_key
        }
        
        response = requests.get(url, params=params)
        data = response.json()
        
        if 'Global Quote' in data:
            quote = data['Global Quote']
            return {
                'symbol': symbol,
                'price': float(quote['05. price']),
                'change': float(quote['09. change']),
                'change_percent': quote['10. change percent']
            }
        else:
            # Fallback to Finnhub
            url = f"https://finnhub.io/api/v1/quote?symbol={symbol}&token={self.finnhub_key}"
            response = requests.get(url)
            data = response.json()
            
            return {
                'symbol': symbol,
                'price': data['c'],
                'change': data['d'],
                'change_percent': data['dp']
            }
    
    def get_historical_data(self, symbol, period='1mo'):
        """Get historical stock data"""
        url = "https://www.alphavantage.co/query"
        params = {
            'function': 'TIME_SERIES_DAILY',
            'symbol': symbol,
            'apikey': self.alpha_vantage_key,
            'outputsize': 'compact'
        }
        
        response = requests.get(url, params=params)
        data = response.json()
        
        if 'Time Series (Daily)' in data:
            time_series = data['Time Series (Daily)']
            df = pd.DataFrame.from_dict(time_series, orient='index')
            df = df.rename(columns={
                '1. open': 'open',
                '2. high': 'high',
                '3. low': 'low',
                '4. close': 'close',
                '5. volume': 'volume'
            })
            df = df.astype(float)
            df.index = pd.to_datetime(df.index)
            df = df.sort_index()
            
            return df
        else:
            raise Exception(f"Error fetching historical data for {symbol}")
    
    def get_market_news(self):
        """Get general market news"""
        url = "https://finnhub.io/api/v1/news"
        params = {
            'category': 'general',
            'token': self.finnhub_key
        }
        
        response = requests.get(url, params=params)
        return response.json()[:10]  # Return top 10 news
    
    def get_trending_stocks(self):
        """Get trending stocks"""
        # You can implement this based on volume, news mentions, etc.
        trending_symbols = ['AAPL', 'TSLA', 'AMZN', 'GOOGL', 'MSFT', 'META', 'NVDA', 'AMD']
        
        trending_data = []
        for symbol in trending_symbols:
            try:
                price_data = self.get_current_price(symbol)
                trending_data.append(price_data)
            except:
                continue
        
        return trending_data