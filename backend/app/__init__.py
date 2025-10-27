from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_login import LoginManager
from flask_socketio import SocketIO
import os

db = SQLAlchemy()
bcrypt = Bcrypt()
login_manager = LoginManager()
socketio = SocketIO()

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = 'edufin-super-secret-key-2024'
    app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://edufin_user:edufin123@localhost/edufin'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    login_manager.init_app(app)
    
    # CORS configuration
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
            "supports_credentials": True
        }
    })
    
    # Initialize SocketIO
    socketio.init_app(app, cors_allowed_origins=["http://localhost:3000", "http://127.0.0.1:3000"])
    
    # Register blueprints
    from app.routes.auth import auth
    from app.routes.portfolio import portfolio
    from app.routes.analysis import analysis
    from app.routes.learning import learning
    from app.routes.simulator import simulator
    from app.routes.profile import profile
    from app.routes.home import home
    
    app.register_blueprint(auth, url_prefix='/api/auth')
    app.register_blueprint(portfolio, url_prefix='/api/portfolio')
    app.register_blueprint(analysis, url_prefix='/api/analysis')
    app.register_blueprint(learning, url_prefix='/api/learning')
    app.register_blueprint(simulator, url_prefix='/api/simulator')
    app.register_blueprint(profile, url_prefix='/api/profile')
    app.register_blueprint(home, url_prefix='/api/home')
    
    return app