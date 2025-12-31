from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Event

event_bp = Blueprint('events', __name__)

@event_bp.route('/', methods=['GET'])
def get_events():
    events = Event.query.all()
    return jsonify([e.to_dict() for e in events])


@event_bp.route('/', methods=['POST'])
@jwt_required()
def create_event():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    event = Event(
        title=data['title'],
        description=data.get('description'),
        event_type=data.get('event_type'),
        location=data.get('location'),
        event_date=data['event_date'],
        created_by=user_id
    )

    db.session.add(event)
    db.session.commit()

    return jsonify({'message': 'Event created'}), 201
