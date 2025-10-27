from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import LearningModule, LearningProgress
from datetime import datetime

learning = Blueprint('learning', __name__)

@learning.route('/modules', methods=['GET'])
@login_required
def get_learning_modules():
    """Get all learning modules with user progress"""
    modules = LearningModule.query.all()
    
    modules_data = []
    for module in modules:
        progress = LearningProgress.query.filter_by(
            user_id=current_user.id, 
            module_id=module.id
        ).first()
        
        modules_data.append({
            'id': module.id,
            'title': module.title,
            'content': module.content[:200] + '...' if len(module.content) > 200 else module.content,
            'module_type': module.module_type,
            'difficulty': module.difficulty,
            'duration': module.duration,
            'progress': progress.progress_percentage if progress else 0,
            'completed': progress.completed if progress else False,
            'last_accessed': progress.last_accessed.isoformat() if progress else None
        })
    
    return jsonify({'modules': modules_data})

@learning.route('/modules/<int:module_id>', methods=['GET'])
@login_required
def get_learning_module(module_id):
    """Get specific learning module content"""
    module = LearningModule.query.get_or_404(module_id)
    
    # Update or create progress
    progress = LearningProgress.query.filter_by(
        user_id=current_user.id,
        module_id=module_id
    ).first()
    
    if not progress:
        progress = LearningProgress(
            user_id=current_user.id,
            module_id=module_id,
            last_accessed=datetime.utcnow()
        )
        db.session.add(progress)
    else:
        progress.last_accessed = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify({
        'module': {
            'id': module.id,
            'title': module.title,
            'content': module.content,
            'module_type': module.module_type,
            'difficulty': module.difficulty,
            'duration': module.duration
        }
    })

@learning.route('/progress/<int:module_id>', methods=['POST'])
@login_required
def update_progress(module_id):
    """Update learning progress for a module"""
    data = request.get_json()
    
    progress = LearningProgress.query.filter_by(
        user_id=current_user.id,
        module_id=module_id
    ).first()
    
    if not progress:
        progress = LearningProgress(
            user_id=current_user.id,
            module_id=module_id
        )
        db.session.add(progress)
    
    progress.progress_percentage = data.get('progress_percentage', progress.progress_percentage)
    progress.completed = data.get('completed', progress.completed)
    progress.last_accessed = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify({
        'message': 'Progress updated successfully',
        'progress': {
            'progress_percentage': progress.progress_percentage,
            'completed': progress.completed
        }
    })

@learning.route('/progress', methods=['GET'])
@login_required
def get_user_progress():
    """Get overall learning progress for the user"""
    progress_records = LearningProgress.query.filter_by(user_id=current_user.id).all()
    
    total_modules = LearningModule.query.count()
    completed_modules = sum(1 for p in progress_records if p.completed)
    overall_progress = sum(p.progress_percentage for p in progress_records) / len(progress_records) if progress_records else 0
    
    return jsonify({
        'total_modules': total_modules,
        'completed_modules': completed_modules,
        'overall_progress': overall_progress,
        'progress_details': [
            {
                'module_id': p.module_id,
                'progress_percentage': p.progress_percentage,
                'completed': p.completed,
                'last_accessed': p.last_accessed.isoformat()
            } for p in progress_records
        ]
    })
