from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Message, User
from sqlalchemy import or_, and_, func

message_bp = Blueprint('messages', __name__)

@message_bp.route('/', methods=['GET'])
@jwt_required()
def get_messages():
    user_id = int(get_jwt_identity())

    messages = Message.query.filter(
        (Message.sender_id == user_id) |
        (Message.receiver_id == user_id)
    ).order_by(Message.created_at.desc()).all()

    return jsonify([m.to_dict() for m in messages])


@message_bp.route('/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    """Get list of conversations with latest message for each"""
    user_id = int(get_jwt_identity())
    
    # Get all unique conversation partners
    sent_to = db.session.query(Message.receiver_id).filter(Message.sender_id == user_id).distinct()
    received_from = db.session.query(Message.sender_id).filter(Message.receiver_id == user_id).distinct()
    
    # Combine and get unique user IDs
    partner_ids = set()
    for (pid,) in sent_to:
        partner_ids.add(pid)
    for (pid,) in received_from:
        partner_ids.add(pid)
    
    conversations = []
    for partner_id in partner_ids:
        # Get latest message with this partner
        latest_message = Message.query.filter(
            or_(
                and_(Message.sender_id == user_id, Message.receiver_id == partner_id),
                and_(Message.sender_id == partner_id, Message.receiver_id == user_id)
            )
        ).order_by(Message.created_at.desc()).first()
        
        # Get unread count
        unread_count = Message.query.filter(
            Message.sender_id == partner_id,
            Message.receiver_id == user_id,
            Message.is_read == False
        ).count()
        
        # Get partner info
        partner = User.query.get(partner_id)
        
        if latest_message and partner:
            conversations.append({
                'partner': partner.to_dict(),
                'latest_message': latest_message.to_dict(),
                'unread_count': unread_count
            })
    
    # Sort by latest message time
    conversations.sort(key=lambda x: x['latest_message']['created_at'], reverse=True)
    
    return jsonify(conversations)


@message_bp.route('/conversation/<int:partner_id>', methods=['GET'])
@jwt_required()
def get_conversation_with(partner_id):
    """Get all messages with a specific user"""
    user_id = int(get_jwt_identity())
    
    messages = Message.query.filter(
        or_(
            and_(Message.sender_id == user_id, Message.receiver_id == partner_id),
            and_(Message.sender_id == partner_id, Message.receiver_id == user_id)
        )
    ).order_by(Message.created_at.asc()).all()
    
    # Mark messages from partner as read
    Message.query.filter(
        Message.sender_id == partner_id,
        Message.receiver_id == user_id,
        Message.is_read == False
    ).update({'is_read': True})
    db.session.commit()
    
    return jsonify([m.to_dict() for m in messages])


@message_bp.route('/', methods=['POST'])
@jwt_required()
def send_message():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    message = Message(
        sender_id=user_id,
        receiver_id=data['receiver_id'],
        content=data['content']
    )

    db.session.add(message)
    db.session.commit()

    return jsonify(message.to_dict()), 201


@message_bp.route('/<int:message_id>/read', methods=['PUT'])
@jwt_required()
def mark_as_read(message_id):
    """Mark a message as read"""
    user_id = int(get_jwt_identity())
    message = Message.query.get_or_404(message_id)
    
    # Only the receiver can mark message as read
    if message.receiver_id != int(user_id):
        return jsonify({'message': 'Unauthorized'}), 403
    
    message.is_read = True
    db.session.commit()
    
    return jsonify({'message': 'Message marked as read'})
