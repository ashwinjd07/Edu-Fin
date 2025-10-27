from app import create_app, db
from app.models import User, InvestorProfile, Portfolio, Holding, Transaction, LearningModule, LearningProgress
import os

def init_database():
    app = create_app()
    
    with app.app_context():
        # Create all tables
        db.create_all()
        print("✅ Database tables created successfully!")
        
        # Add sample learning modules
        add_sample_data()
        print("✅ Sample data added successfully!")

def add_sample_data():
    # Check if modules already exist
    if LearningModule.query.count() == 0:
        modules = [
            LearningModule(
                title='Introduction to Stock Market',
                content='Learn the basics of stock market investing...',
                module_type='article',
                difficulty='beginner',
                duration=30
            ),
            LearningModule(
                title='Technical Analysis Fundamentals',
                content='Understanding charts and technical indicators...',
                module_type='video',
                difficulty='intermediate',
                duration=45
            ),
            LearningModule(
                title='Risk Management Strategies',
                content='How to manage risk in your investment portfolio...',
                module_type='article',
                difficulty='intermediate',
                duration=25
            ),
            LearningModule(
                title='Portfolio Diversification',
                content='The importance of diversifying your investments...',
                module_type='video',
                difficulty='beginner',
                duration=35
            )
        ]
        
        for module in modules:
            db.session.add(module)
        
        db.session.commit()
        print("✅ Learning modules added!")

if __name__ == '__main__':
    init_database()