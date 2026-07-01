print("Loading property routes...")

from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.property import Property

property_bp = Blueprint("property", __name__)


@property_bp.post("/")
def create_property():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid JSON body"}), 400

    if "name" not in data or "address" not in data:
        return jsonify({"message": "Name and address are required"}), 400

    property = Property(
        name=data["name"],
        address=data["address"]
    )

    try:
        db.session.add(property)
        db.session.commit()

        return jsonify({
            "message": "Property created successfully",
            "id": property.id
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({
            "message": "Failed to create property"
        }), 500


@property_bp.get("/")
def get_properties():
    properties = Property.query.all()

    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "address": p.address,
            "created_at": p.created_at,
            "updated_at": p.updated_at
        }
        for p in properties
    ]), 200


@property_bp.put("/<int:id>")
def update_property(id):
    property = Property.query.get_or_404(id)

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid JSON body"}), 400

    property.name = data.get("name", property.name)
    property.address = data.get("address", property.address)

    try:
        db.session.commit()

        return jsonify({
            "message": "Property Updated Successfully"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "message": "Failed to update property"
        }), 500


@property_bp.delete("/<int:id>")
def delete_property(id):
    property = Property.query.get_or_404(id)

    try:
        db.session.delete(property)
        db.session.commit()

        return jsonify({
            "message": "Property Deleted Successfully"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "message": "Failed to delete property"
        }), 500