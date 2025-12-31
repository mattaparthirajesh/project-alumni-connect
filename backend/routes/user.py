from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User

user_bp = Blueprint('users', __name__)

@user_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())


@user_bp.route('/me', methods=['PUT'])
@jwt_required()
def update_me():
    """Update current user's profile"""
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    # Update allowed fields
    allowed_fields = ['full_name', 'bio', 'phone', 'location', 'profile_picture', 'college',
                     'student_id', 'graduation_year', 'major', 'current_year',
                     'company', 'position', 'industry', 'years_of_experience', 'linkedin_url']
    
    integer_fields = ['graduation_year', 'current_year', 'years_of_experience']

    try:
        for field in allowed_fields:
            if field in data:
                value = data[field]
                # Convert to integer if it's an integer field and value is present
                if field in integer_fields and value:
                    try:
                        value = int(value)
                    except (ValueError, TypeError):
                        # If conversion fails, ignore this field or set to None
                        continue
                
                setattr(user, field, value)
        
        db.session.commit()
        return jsonify(user.to_dict())
    except Exception as e:
        db.session.rollback()
        print(f"Error updating user {user_id}: {str(e)}")
        return jsonify({'error': str(e)}), 500


@user_bp.route('/', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all users with optional role filtering"""
    role = request.args.get('role')
    
    if role:
        users = User.query.filter_by(role=role).all()
    else:
        users = User.query.all()
    
    return jsonify([user.to_dict() for user in users])


@user_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    """Get specific user by ID"""
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())
