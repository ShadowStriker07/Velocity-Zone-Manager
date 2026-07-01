from flask import Flask
from flask_cors import CORS

from config import Config
from app.extensions import db, jwt, migrate


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    # Models
    from app.models.user import User
    from app.models.property import Property
    from app.models.zone import Zone

    # Blueprints
    from app.routes.auth import auth_bp
    from app.routes.property import property_bp
    from app.routes.zone import zone_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(property_bp, url_prefix="/api/properties")
    app.register_blueprint(zone_bp, url_prefix="/api/zones")

    @app.get("/")
    def home():
        return {"message": "Velocity Zone Manager Backend Running 🚀"}

    # with app.app_context():
    #     from app.seed import seed_database
    #     seed_database()

    return app