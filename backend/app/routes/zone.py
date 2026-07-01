

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.models.zone import Zone
from app.models.property import Property
from app.services.zone_service import (
    create_zone,
    update_zone,
    zone_to_response,
    summary,
    ZoneValidationError,
)
from app.extensions import db

zone_bp = Blueprint("zone", __name__)


@zone_bp.route("/", methods=["GET"])

@jwt_required()
def get_zones():
    """Get all zones, optionally filtered by property_id query parameter."""
    property_id = request.args.get('property_id', type=int)
    query = Zone.query
    if property_id is not None:
        Property.query.get_or_404(property_id)       # ensure property exists
        query = query.filter_by(property_id=property_id)
    zones = query.all()
    return jsonify([zone_to_response(z) for z in zones]), 200


@zone_bp.route('/', methods=['POST'])
@jwt_required()
def create_zone_route():
    """Create a new zone. JSON body must include property_id."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'message': 'Invalid JSON body'}), 400

    property_id = data.get('property_id')
    if not property_id:
        return jsonify({'message': 'property_id is required.'}), 400

    Property.query.get_or_404(property_id)

    try:
        zone = create_zone(property_id, data)
        return jsonify(zone_to_response(zone)), 201
    except ZoneValidationError as e:
        return jsonify({'message': e.message}), e.status_code
    except Exception:
        db.session.rollback()
        return jsonify({'message': 'An unexpected error occurred.'}), 500


@zone_bp.route('/<int:zone_id>', methods=['GET'])
@jwt_required()
def get_zone(zone_id):
    """Fetch a single zone by ID."""
    zone = Zone.query.get_or_404(zone_id)
    return jsonify(zone_to_response(zone)), 200


@zone_bp.route('/<int:zone_id>', methods=['PUT'])
@jwt_required()
def update_zone_route(zone_id):
    """Update an existing zone with partial data."""
    zone = Zone.query.get_or_404(zone_id)
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'message': 'Invalid JSON body'}), 400

    try:
        updated = update_zone(zone, data)
        return jsonify(zone_to_response(updated)), 200
    except ZoneValidationError as e:
        return jsonify({'message': e.message}), e.status_code
    except Exception:
        db.session.rollback()
        return jsonify({'message': 'An unexpected error occurred.'}), 500


@zone_bp.route('/<int:zone_id>', methods=['DELETE'])
@jwt_required()
def delete_zone(zone_id):
    """Delete a zone."""
    zone = Zone.query.get_or_404(zone_id)
    try:
        db.session.delete(zone)
        db.session.commit()
        return jsonify({'message': 'Zone deleted successfully.'}), 200
    except Exception:
        db.session.rollback()
        return jsonify({'message': 'An unexpected error occurred.'}), 500


@zone_bp.route('/summary/<int:property_id>', methods=['GET'])

def get_summary(property_id):
    """Return summary of zones for a given property."""
    Property.query.get_or_404(property_id)
    try:
        data = summary(property_id)
        return jsonify(data), 200
    except Exception:
        db.session.rollback()
        return jsonify({'message': 'An unexpected error occurred while fetching summary.'}), 500
