from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Connection

connection_bp = Blueprint('connections', __name__)

@connection_bp.route('/', methods=['GET'])
@jwt_required()
def get_connections():
    user_id = int(get_jwt_identity())
    print(f"DEBUG: get_connections for User {user_id}")

    connections = Connection.query.filter(
        (Connection.sender_id == user_id) |
        (Connection.receiver_id == user_id)
    ).all()
    print(f"DEBUG: Found {len(connections)} connections")

    return jsonify([c.to_dict() for c in connections])


@connection_bp.route('/pending', methods=['GET'])
@jwt_required()
def get_pending_connections():
    """Get pending connection requests received by current user"""
    user_id = int(get_jwt_identity())
    print(f"DEBUG: get_pending_connections for User {user_id}")
    
    connections = Connection.query.filter(
        Connection.receiver_id == user_id,
        Connection.status == 'pending'
    ).all()
    print(f"DEBUG: Found {len(connections)} pending requests")
    
    return jsonify([c.to_dict() for c in connections])


@connection_bp.route('/accepted', methods=['GET'])
@jwt_required()
def get_accepted_connections():
    """Get accepted connections for current user"""
    user_id = int(get_jwt_identity())
    
    connections = Connection.query.filter(
        (Connection.sender_id == user_id) | (Connection.receiver_id == user_id),
        Connection.status == 'accepted'
    ).all()
    
    return jsonify([c.to_dict() for c in connections])


@connection_bp.route('/', methods=['POST'])
@jwt_required()
def send_connection():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    receiver_id = data['receiver_id']
    print(f"DEBUG: send_connection FROM {user_id} TO {receiver_id}")

    connection = Connection(
        sender_id=user_id,
        receiver_id=receiver_id,
        message=data.get('message')
    )

    db.session.add(connection)
    db.session.commit()
    print(f"DEBUG: Connection created with ID {connection.id}")

    return jsonify(connection.to_dict()), 201


@connection_bp.route('/<int:connection_id>', methods=['PUT'])
@jwt_required()
def update_connection(connection_id):
    """Update connection status (accept/reject)"""
    user_id = int(get_jwt_identity())
    print(f"DEBUG: update_connection {connection_id} BY User {user_id}")
    
    connection = Connection.query.get_or_404(connection_id)
    print(f"DEBUG: Connection Found: {connection.id} (Receiver: {connection.receiver_id})")
    
    # Only the receiver can update the connection
    if connection.receiver_id != user_id:
        print(f"DEBUG: UNAUTHORIZED! Conn Receiver {connection.receiver_id} != Current User {user_id}")
        return jsonify({'message': 'Unauthorized'}), 403
    
    data = request.get_json()
    status = data.get('status')
    print(f"DEBUG: Updating status to {status}")
    
    if status not in ['accepted', 'rejected']:
        return jsonify({'message': 'Invalid status'}), 400
    
    connection.status = status
    db.session.commit()
    print(f"DEBUG: Connection {connection.id} status updated to {status}")
    
    return jsonify(connection.to_dict())
