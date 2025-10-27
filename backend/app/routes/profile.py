from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import InvestorProfile, User
from datetime import datetime

profile = Blueprint('profile', __name__)

@profile.route('', methods=['GET'])
@login_required
def get_profile():
    """Get user's investor profile"""
    profile = InvestorProfile.query.filter_by(user_id=current_user.id).first()
    
    if not profile:
        # Create default profile if doesn't exist
        profile = InvestorProfile(user_id=current_user.id)
        db.session.add(profile)
        db.session.commit()
    
    return jsonify({
        'profile': {
            'risk_tolerance': profile.risk_tolerance,
            'investment_goal': profile.investment_goal,
            'experience_level': profile.experience_level,
            'preferred_sectors': profile.preferred_sectors,
            'created_at': profile.created_at.isoformat(),
            'updated_at': profile.updated_at.isoformat()
        }
    })

@profile.route('', methods=['PUT'])
@login_required
def update_profile():
    """Update user's investor profile"""
    data = request.get_json()
    
    profile = InvestorProfile.query.filter_by(user_id=current_user.id).first()
    
    if not profile:
        profile = InvestorProfile(user_id=current_user.id)
        db.session.add(profile)
    
    profile.risk_tolerance = data.get('risk_tolerance', profile.risk_tolerance)
    profile.investment_goal = data.get('investment_goal', profile.investment_goal)
    profile.experience_level = data.get('experience_level', profile.experience_level)
    profile.preferred_sectors = data.get('preferred_sectors', profile.preferred_sectors)
    profile.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify({
        'message': 'Profile updated successfully',
        'profile': {
            'risk_tolerance': profile.risk_tolerance,
            'investment_goal': profile.investment_goal,
            'experience_level': profile.experience_level,
            'preferred_sectors': profile.preferred_sectors
        }
    })

@profile.route('/risk-assessment', methods=['POST'])
@login_required
def assess_risk():
    """Assess user's risk tolerance based on questionnaire"""
    data = request.get_json()
    answers = data.get('answers', [])
    
    # Calculate risk score based on answers
    risk_score = 0
    for answer in answers:
        risk_score += answer.get('score', 0)
    
    # Determine risk tolerance based on score
    if risk_score <= 10:
        risk_tolerance = 'conservative'
    elif risk_score <= 20:
        risk_tolerance = 'moderate'
    else:
        risk_tolerance = 'aggressive'
    
    # Update profile
    profile = InvestorProfile.query.filter_by(user_id=current_user.id).first()
    if not profile:
        profile = InvestorProfile(user_id=current_user.id)
        db.session.add(profile)
    
    profile.risk_tolerance = risk_tolerance
    profile.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify({
        'risk_tolerance': risk_tolerance,
        'risk_score': risk_score,
        'message': f'Your risk tolerance is assessed as {risk_tolerance}'
    })

@profile.route('/stats', methods=['GET'])
@login_required
def get_user_stats():
    """Get user statistics and performance"""
    # Get portfolio stats
    portfolios = Portfolio.query.filter_by(user_id=current_user.id).all()
    
    total_portfolios = len(portfolios)
    total_invested = sum(p.initial_balance for p in portfolios)
    
    # Get learning progress
    from app.models import LearningProgress
    learning_progress = LearningProgress.query.filter_by(user_id=current_user.id).all()
    completed_modules = sum(1 for p in learning_progress if p.completed)
    total_progress = sum(p.progress_percentage for p in learning_progress) / len(learning_progress) if learning_progress else 0
    
    # Get transaction count
    from app.models import Transaction
    transaction_count = Transaction.query.filter_by(user_id=current_user.id).count()
    
    return jsonify({
        'total_portfolios': total_portfolios,
        'total_invested': total_invested,
        'completed_modules': completed_modules,
        'learning_progress': total_progress,
        'total_transactions': transaction_count,
        'joined_date': current_user.created_at.isoformat()
    })
