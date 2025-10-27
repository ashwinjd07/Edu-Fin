# from app import create_app, db
# app = create_app()
# with app.app_context():
#     db.drop_all()
#     db.create_all()
#     print("Database reset successfully!")

from app import create_app, db
app = create_app()

with app.app_context():
    # Drop all tables
    db.drop_all()
    print("🗑️ Tables dropped")
    
    # Create fresh tables
    db.create_all()
    print("✅ Fresh tables created")
    
    # Test connection
    from app.models import User
    user_count = User.query.count()
    print(f"👥 User count: {user_count}")