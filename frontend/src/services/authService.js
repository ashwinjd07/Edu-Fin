import axios from 'axios';
import io from 'socket.io-client';

const API_URL = 'http://127.0.0.1:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
});

// Socket.IO connection
let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io('http://127.0.0.1:5000', {
      transports: ['websocket'],
      withCredentials: true
    });
    
    socket.on('connect', () => {
      console.log('🔌 Connected to real-time server');
    });
    
    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from real-time server');
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 ${config.method?.toUpperCase()} to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} from ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.message);
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  async logout() {
    await api.get('/auth/logout');
  },

  async getCurrentUser() {
    const response = await api.get('/auth/user');
    return response.data.user;
  }
};

// Portfolio Services
export const portfolioService = {
  async createPortfolio(portfolioData) {
    const response = await api.post('/portfolio/create', portfolioData);
    return response.data;
  },
  async getPortfolio(portfolioId) {
    const response = await api.get(`/portfolio/${portfolioId}`);
    return response.data;
  },
  async buyStock(portfolioId, stockData) {
    const response = await api.post(`/portfolio/${portfolioId}/buy`, stockData);
    return response.data;
  },
  async sellStock(portfolioId, stockData) {
    const response = await api.post(`/portfolio/${portfolioId}/sell`, stockData);
    return response.data;
  }
};

// Analysis Services
export const analysisService = {
  async getPredictions(symbol) {
    const response = await api.get(`/analysis/predict/${symbol}`);
    return response.data;
  },
  async getSentiment(symbol) {
    const response = await api.get(`/analysis/sentiment/${symbol}`);
    return response.data;
  },
  async getRecommendations() {
    const response = await api.get('/analysis/recommendations');
    return response.data;
  },
  async getSectorPerformance() {
    const response = await api.get('/analysis/sector-performance');
    return response.data;
  },
  async getStockRecommendations() {
    const response = await api.get('/analysis/stock-recommendations');
    return response.data;
  },
  async getRealtimePrices(symbols) {
    const response = await api.get('/analysis/realtime-prices', {
      params: { symbols: symbols.join(',') }
    });
    return response.data;
  },
  async trainModels() {
    const response = await api.post('/analysis/train-models');
    return response.data;
  },
  async getTechnicalAnalysis(symbol) {
    const response = await api.get(`/analysis/technical-analysis/${symbol}`);
    return response.data;
  }
};

// Learning Services
export const learningService = {
  async getModules() {
    const response = await api.get('/learning/modules');
    return response.data;
  },
  async getModule(moduleId) {
    const response = await api.get(`/learning/modules/${moduleId}`);
    return response.data;
  },
  async updateProgress(moduleId, progressData) {
    const response = await api.post(`/learning/progress/${moduleId}`, progressData);
    return response.data;
  },
  async getUserProgress() {
    const response = await api.get('/learning/progress');
    return response.data;
  }
};

// Simulator Services
export const simulatorService = {
  async createSimulator() {
    const response = await api.post('/simulator/create');
    return response.data;
  },
  async getSimulatorPortfolio() {
    const response = await api.get('/simulator/portfolio');
    return response.data;
  },
  async buyStockSimulator(stockData) {
    const response = await api.post('/simulator/buy', stockData);
    return response.data;
  },
  async sellStockSimulator(stockData) {
    const response = await api.post('/simulator/sell', stockData);
    return response.data;
  },
  async getSimulatorTransactions() {
    const response = await api.get('/simulator/transactions');
    return response.data;
  }
};

// Profile Services
export const profileService = {
  async getProfile() {
    const response = await api.get('/profile');
    return response.data;
  },
  async updateProfile(profileData) {
    const response = await api.put('/profile', profileData);
    return response.data;
  },
  async assessRisk(answers) {
    const response = await api.post('/profile/risk-assessment', { answers });
    return response.data;
  },
  async getUserStats() {
    const response = await api.get('/profile/stats');
    return response.data;
  }
};

// Market Data Services
export const marketService = {
  async getMarketData() {
    const response = await api.get('/home/market-data');
    return response.data;
  },
  async getUserDashboard() {
    const response = await api.get('/home/dashboard-data');
    return response.data;
  }
};

// Test connection
export const testConnection = async () => {
  try {
    const response = await api.get('/auth/test');
    return response.data;
  } catch (error) {
    throw new Error(`Backend connection failed: ${error.message}`);
  }
};

// Socket event handlers
export const setupSocketListeners = (onStockUpdate, onTransactionUpdate) => {
  const socket = connectSocket();
  
  socket.on('stock_updates', (data) => {
    if (onStockUpdate) onStockUpdate(data);
  });
  
  socket.on('transaction_update', (data) => {
    if (onTransactionUpdate) onTransactionUpdate(data);
  });
  
  return socket;
};