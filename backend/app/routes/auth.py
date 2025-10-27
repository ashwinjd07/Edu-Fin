from flask import Blueprint, request, jsonify
from app import db, bcrypt
from app.models import User, InvestorProfile
from flask_login import login_user, logout_user, login_required, current_user

auth = Blueprint('auth', __name__)

@auth.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        print("Registration attempt:", data.get('username'))
        
        # Validation
        if not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'All fields are required'}), 400
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Username already exists'}), 400
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already exists'}), 400
        
        # Create user
        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        user = User(
            username=data['username'],
            email=data['email'],
            password=hashed_password,
            phone=data.get('phone', '')
        )
        db.session.add(user)
        db.session.commit()
        
        # Create profile
        profile = InvestorProfile(
            user_id=user.id,
            full_name=data.get('full_name', ''),
            risk_tolerance=data.get('risk_tolerance', 'moderate'),
            investment_goal=data.get('investment_goal', 'growth'),
            experience_level=data.get('experience_level', 'beginner')
        )
        db.session.add(profile)
        
        # Create main portfolio
        from app.models import Portfolio
        portfolio = Portfolio(user_id=user.id, name='Main Portfolio')
        db.session.add(portfolio)
        
        db.session.commit()
        
        login_user(user)
        
        return jsonify({
            'message': 'User created successfully',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@auth.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        user = User.query.filter_by(username=data.get('username')).first()
        
        if user and bcrypt.check_password_hash(user.password, data.get('password')):
            login_user(user)
            return jsonify({
                'message': 'Login successful',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email
                }
            })
        
        return jsonify({'error': 'Invalid username or password'}), 401
        
    except Exception as e:
        return jsonify({'error': 'Login failed'}), 500

@auth.route('/logout')
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logout successful'})

@auth.route('/user')
@login_required
def get_user():
    profile = current_user.profile
    return jsonify({
        'user': {
            'id': current_user.id,
            'username': current_user.username,
            'email': current_user.email,
            'phone': current_user.phone,
            'full_name': profile.full_name if profile else '',
            'risk_tolerance': profile.risk_tolerance if profile else 'moderate',
            'investment_goal': profile.investment_goal if profile else 'growth',
            'experience_level': profile.experience_level if profile else 'beginner'
        }
    })