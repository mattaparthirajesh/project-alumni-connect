from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Job

job_bp = Blueprint('jobs', __name__)

@job_bp.route('/', methods=['GET'])
def get_jobs():
    jobs = Job.query.all()
    return jsonify([j.to_dict() for j in jobs])


@job_bp.route('/', methods=['POST'])
@jwt_required()
def create_job():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    job = Job(
        title=data['title'],
        company=data['company'],
        description=data.get('description'),
        location=data.get('location'),
        job_type=data.get('job_type'),
        salary_range=data.get('salary_range'),
        requirements=data.get('requirements'),
        posted_by=user_id
    )

    db.session.add(job)
    db.session.commit()

    return jsonify({'message': 'Job posted'}), 201
