from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from app.extensions import db
from app.models.user import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():

    data = request.get_json()

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if User.query.filter(
        (User.username == username) |
        (User.email == email)
    ).first():

        return jsonify({
            "message": "User already exists"
        }), 400

    user = User(
        username=username,
        email=email
    )

    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "Registration Successful"
    }), 201


@auth_bp.post("/login")
def login():

    data = request.get_json()

    user = User.query.filter_by(
        email=data.get("email")
    ).first()

    if not user:
        return jsonify({
            "message": "Invalid credentials"
        }), 401

    if not user.check_password(
        data.get("password")
    ):
        return jsonify({
            "message": "Invalid credentials"
        }), 401

    token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "access_token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email
        }
    }), 200