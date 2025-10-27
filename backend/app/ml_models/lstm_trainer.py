import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from sklearn.preprocessing import MinMaxScaler
import yfinance as yf
from datetime import datetime, timedelta
import joblib
import os

class LSTMTrainer:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.sequence_length = 60
        self.model_dir = 'app/ml_models/trained_models'
        
        # Create model directory if it doesn't exist
        os.makedirs(self.model_dir, exist_ok=True)
    
    def fetch_stock_data(self, symbol, period='2y'):
        """Fetch stock data from Yahoo Finance"""
        try:
            stock = yf.Ticker(symbol)
            data = stock.history(period=period)
            
            if data.empty:
                print(f"No data found for {symbol}")
                return None
            
            # Keep only necessary columns
            data = data[['Open', 'High', 'Low', 'Close', 'Volume']]
            data.columns = ['open', 'high', 'low', 'close', 'volume']
            
            return data
        except Exception as e:
            print(f"Error fetching data for {symbol}: {e}")
            return None
    
    def prepare_data(self, data):
        """Prepare data for LSTM training"""
        # Use closing prices for prediction
        prices = data['close'].values.reshape(-1, 1)
        
        # Scale the data
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled_data = scaler.fit_transform(prices)
        
        # Create sequences
        X, y = [], []
        for i in range(self.sequence_length, len(scaled_data)):
            X.append(scaled_data[i-self.sequence_length:i, 0])
            y.append(scaled_data[i, 0])
        
        return np.array(X), np.array(y), scaler
    
    def build_model(self, input_shape):
        """Build LSTM model architecture"""
        model = Sequential([
            LSTM(50, return_sequences=True, input_shape=input_shape),
            Dropout(0.2),
            LSTM(50, return_sequences=True),
            Dropout(0.2),
            LSTM(50, return_sequences=False),
            Dropout(0.2),
            Dense(25),
            Dense(1)
        ])
        
        model.compile(optimizer='adam', loss='mean_squared_error')
        return model
    
    def train_model(self, symbol, data):
        """Train LSTM model for a specific stock"""
        try:
            # Prepare data
            X, y, scaler = self.prepare_data(data)
            
            if len(X) == 0:
                print(f"Insufficient data for {symbol}")
                return None
            
            # Reshape X for LSTM
            X = X.reshape(X.shape[0], X.shape[1], 1)
            
            # Split data (80% train, 20% test)
            split = int(0.8 * len(X))
            X_train, X_test = X[:split], X[split:]
            y_train, y_test = y[:split], y[split:]
            
            # Build and train model
            model = self.build_model((X.shape[1], 1))
            
            print(f"Training model for {symbol}...")
            history = model.fit(
                X_train, y_train,
                batch_size=32,
                epochs=50,
                validation_data=(X_test, y_test),
                verbose=0
            )
            
            # Store model and scaler
            self.models[symbol] = model
            self.scalers[symbol] = scaler
            
            # Save model and scaler
            model.save(f'{self.model_dir}/lstm_{symbol}.h5')
            joblib.dump(scaler, f'{self.model_dir}/scaler_{symbol}.pkl')
            
            print(f"✅ Model trained and saved for {symbol}")
            return model, scaler
            
        except Exception as e:
            print(f"Error training model for {symbol}: {e}")
            return None
    
    def predict_future(self, symbol, data, days=30):
        """Predict future stock prices"""
        try:
            if symbol not in self.models:
                # Try to load pre-trained model
                model_path = f'{self.model_dir}/lstm_{symbol}.h5'
                scaler_path = f'{self.model_dir}/scaler_{symbol}.pkl'
                
                if os.path.exists(model_path) and os.path.exists(scaler_path):
                    self.models[symbol] = tf.keras.models.load_model(model_path)
                    self.scalers[symbol] = joblib.load(scaler_path)
                else:
                    print(f"No trained model found for {symbol}")
                    return None
            
            model = self.models[symbol]
            scaler = self.scalers[symbol]
            
            # Prepare last sequence
            prices = data['close'].values.reshape(-1, 1)
            scaled_data = scaler.transform(prices)
            
            last_sequence = scaled_data[-self.sequence_length:]
            
            predictions = []
            current_sequence = last_sequence.reshape(1, self.sequence_length, 1)
            
            for _ in range(days):
                next_pred = model.predict(current_sequence, verbose=0)
                predictions.append(next_pred[0, 0])
                
                # Update sequence
                current_sequence = np.append(
                    current_sequence[:, 1:, :],
                    next_pred.reshape(1, 1, 1),
                    axis=1
                )
            
            # Inverse transform predictions
            predictions = np.array(predictions).reshape(-1, 1)
            predictions = scaler.inverse_transform(predictions)
            
            return predictions.flatten()
            
        except Exception as e:
            print(f"Error predicting for {symbol}: {e}")
            return None
    
    def train_all_models(self, symbols):
        """Train models for all specified symbols"""
        print("🚀 Starting model training for all stocks...")
        
        for symbol in symbols:
            data = self.fetch_stock_data(symbol)
            if data is not None and len(data) > 100:
                self.train_model(symbol, data)
            else:
                print(f"⚠️ Insufficient data for {symbol}, skipping...")
        
        print("✅ All models trained successfully!")

# Example usage
if __name__ == '__main__':
    trainer = LSTMTrainer()
    symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA']
    trainer.train_all_models(symbols)