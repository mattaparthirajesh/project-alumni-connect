from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from extensions import db, bcrypt
from models import User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Log incoming request for debugging
        print(f"Registration attempt for email: {data.get('email')}")

        if User.query.filter_by(email=data['email']).first():
            return jsonify({'message': 'Email already exists'}), 400

        password_hash = bcrypt.generate_password_hash(
            data['password']
        ).decode('utf-8')

        user = User(
            email=data['email'],
            password_hash=password_hash,
            full_name=data['full_name'],
            role=data['role']
        )

        db.session.add(user)
        db.session.commit()
        
        print(f"User registered successfully: {user.email}")
        return jsonify({'message': 'User registered successfully'}), 201
        
    except KeyError as e:
        print(f"Missing field in registration: {str(e)}")
        return jsonify({'message': f'Missing required field: {str(e)}'}), 400
    except Exception as e:
        db.session.rollback()
        print(f"Registration error: {str(e)}")
        return jsonify({'message': 'Registration failed', 'error': str(e)}), 500



@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'message': 'No data provided'}), 400
            
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'message': 'Email and password are required'}), 400
        
        user = User.query.filter_by(email=email).first()

        if not user or not bcrypt.check_password_hash(user.password_hash, password):
            return jsonify({'message': 'Invalid credentials'}), 401

        token = create_access_token(identity=str(user.id))

        return jsonify({
            'access_token': token,
            'user': user.to_dict()
        })
    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({'message': 'Login failed', 'error': str(e)}), 500
