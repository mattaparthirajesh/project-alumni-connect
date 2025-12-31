from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Post

post_bp = Blueprint('posts', __name__)

@post_bp.route('/', methods=['GET'])
def get_posts():
    posts = Post.query.order_by(Post.created_at.desc()).all()
    return jsonify([p.to_dict() for p in posts])


@post_bp.route('/', methods=['POST'])
@jwt_required()
def create_post():
    user_id = get_jwt_identity()
    data = request.get_json()

    post = Post(
        user_id=user_id,
        content=data['content'],
        image_url=data.get('image_url')
    )

    db.session.add(post)
    db.session.commit()

    return jsonify({'message': 'Post created'}), 201
