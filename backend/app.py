from flask import Flask, jsonify, request
from dotenv import load_dotenv
from datetime import timedelta
import os

# Load environment variables
load_dotenv()

from flask_cors import CORS
from extensions import db, bcrypt, jwt

app = Flask(__name__)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL',
    'mysql+pymysql://root:rajesh0649%40sql@localhost/alumni_connect'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv(
    'JWT_SECRET_KEY',
    'your-secret-key-change-in-production'
)
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)

# Initialize extensions
db.init_app(app)
bcrypt.init_app(app)
jwt.init_app(app)
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}}, supports_credentials=True)

# JWT Error Handlers - return proper JSON responses
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    print("DEBUG: Token expired")
    return jsonify({'message': 'Token has expired', 'error': 'token_expired'}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    print(f"DEBUG: Invalid token: {error}")
    return jsonify({'message': 'Invalid token', 'error': 'invalid_token'}), 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    print(f"DEBUG: Missing token: {error}")
    return jsonify({'message': 'Authorization token is missing', 'error': 'missing_token'}), 401

@jwt.token_verification_failed_loader
def token_verification_failed_callback(jwt_header, jwt_payload):
    print("DEBUG: Token verification failed")
    return jsonify({'message': 'Token verification failed', 'error': 'token_verification_failed'}), 401

# Import models AFTER db is ready
from models import User, Connection, Message, Event, Job, Post

# Import routes
from routes.auth import auth_bp
from routes.user import user_bp
from routes.connection import connection_bp
from routes.message import message_bp
from routes.event import event_bp
from routes.job import job_bp
from routes.post import post_bp
from routes.upload import upload_bp

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(user_bp, url_prefix='/api/users')
app.register_blueprint(connection_bp, url_prefix='/api/connections')
app.register_blueprint(message_bp, url_prefix='/api/messages')
app.register_blueprint(event_bp, url_prefix='/api/events')
app.register_blueprint(job_bp, url_prefix='/api/jobs')
app.register_blueprint(post_bp, url_prefix='/api/posts')
app.register_blueprint(upload_bp, url_prefix='/api/upload')

@app.route('/')
def index():
    return jsonify({
        'message': 'Alumni Connect API',
        'version': '1.0.0',
        'status': 'running'
    })

@app.route('/api/health')
def health():
    return jsonify({'status': 'healthy'})

# Add CORS headers to all responses (including errors)
# CORS handled by flask-cors extension

# Handle errors and ensure CORS headers are present
@app.errorhandler(500)
def handle_500(error):
    response = jsonify({'message': 'Internal server error', 'error': str(error)})
    response.status_code = 500
    return response

@app.errorhandler(Exception)
def handle_exception(error):
    response = jsonify({'message': 'An error occurred', 'error': str(error)})
    response.status_code = 500
    return response

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
