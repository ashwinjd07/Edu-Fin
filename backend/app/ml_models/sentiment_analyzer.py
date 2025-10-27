import requests
from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import numpy as np
from datetime import datetime, timedelta

class SentimentAnalyzer:
    def __init__(self):
        self.analyzer = SentimentIntensityAnalyzer()
        self.news_cache = {}
    
    def analyze_text_sentiment(self, text):
        """Analyze sentiment of text using multiple methods"""
        # VADER sentiment
        vader_score = self.analyzer.polarity_scores(text)['compound']
        
        # TextBlob sentiment
        blob = TextBlob(text)
        blob_score = blob.sentiment.polarity
        
        # Combined weighted score
        combined_score = (vader_score * 0.6) + (blob_score * 0.4)
        
        return {
            'vader_score': vader_score,
            'textblob_score': blob_score,
            'combined_score': combined_score,
            'sentiment': self._get_sentiment_label(combined_score)
        }
    
    def get_stock_sentiment(self, symbol):
        """Get sentiment analysis for a stock using mock news data"""
        # Mock news data for demonstration
        mock_news = self._get_mock_news(symbol)
        
        sentiments = []
        for news_item in mock_news:
            sentiment = self.analyze_text_sentiment(news_item['headline'] + " " + news_item['summary'])
            sentiments.append(sentiment['combined_score'])
        
        if not sentiments:
            return {
                'score': 0,
                'sentiment': 'neutral',
                'confidence': 0,
                'news_count': 0
            }
        
        avg_score = np.mean(sentiments)
        confidence = min(abs(avg_score) * 2, 1.0)  # Convert to confidence score
        
        return {
            'score': round(avg_score, 3),
            'sentiment': self._get_sentiment_label(avg_score),
            'confidence': round(confidence, 3),
            'news_count': len(sentiments),
            'news_samples': mock_news[:3]  # Return sample news
        }
    
    def _get_sentiment_label(self, score):
        """Convert score to sentiment label"""
        if score > 0.1:
            return 'bullish'
        elif score < -0.1:
            return 'bearish'
        else:
            return 'neutral'
    
    def _get_mock_news(self, symbol):
        """Generate mock news data based on stock symbol"""
        news_templates = {
            'AAPL': [
                {
                    'headline': f"Apple announces groundbreaking AI features in new iPhone",
                    'summary': "Apple's latest iPhone release includes advanced AI capabilities that are expected to drive sales growth.",
                    'source': 'Tech News',
                    'date': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
                },
                {
                    'headline': f"Apple faces regulatory challenges in European markets",
                    'summary': "New regulations in Europe may impact Apple's market share and profitability.",
                    'source': 'Financial Times',
                    'date': (datetime.now() - timedelta(days=2)).strftime('%Y-%m-%d')
                }
            ],
            'MSFT': [
                {
                    'headline': "Microsoft Azure continues to gain market share",
                    'summary': "Microsoft's cloud division shows strong growth amid increasing enterprise adoption.",
                    'source': 'Cloud Weekly',
                    'date': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
                }
            ],
            'TSLA': [
                {
                    'headline': "Tesla unveils new electric vehicle model",
                    'summary': "Tesla's new model receives positive reviews and strong pre-order numbers.",
                    'source': 'Auto News',
                    'date': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
                }
            ],
            'NVDA': [
                {
                    'headline': "NVIDIA dominates AI chip market",
                    'summary': "Strong demand for AI chips drives NVIDIA's record quarterly revenue.",
                    'source': 'Tech Investors',
                    'date': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
                }
            ]
        }
        
        return news_templates.get(symbol, [
            {
                'headline': f"{symbol} shows strong quarterly performance",
                'summary': f"Company {symbol} exceeds market expectations with latest earnings report.",
                'source': 'Market Watch',
                'date': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
            }
        ])
    
    def get_market_sentiment(self, symbols):
        """Get overall market sentiment for multiple symbols"""
        sentiments = []
        for symbol in symbols:
            sentiment = self.get_stock_sentiment(symbol)
            sentiments.append({
                'symbol': symbol,
                **sentiment
            })
        
        overall_score = np.mean([s['score'] for s in sentiments])
        
        return {
            'overall_sentiment': self._get_sentiment_label(overall_score),
            'overall_score': round(overall_score, 3),
            'detailed_sentiments': sentiments
        }