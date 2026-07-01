# backend/app/models/zone.py
from app.extensions import db
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.orm import relationship


class Zone(db.Model):
    __tablename__ = 'zones'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    polygon = db.Column(JSON, nullable=False)          # GeoJSON geometry
    speed_limit = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(50), default='active')
    zone_type = db.Column(db.String(50), nullable=True)

    # New columns for TER-S02
    acreage = db.Column(db.Float, nullable=True)       # auto‑calculated from polygon
    mower_count = db.Column(db.Integer, nullable=False, default=1)

    property_id = db.Column(db.Integer, db.ForeignKey('properties.id'), nullable=False)
    property = relationship('Property', back_populates='zones')

    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    def __repr__(self):
        return f'<Zone {self.name} (id={self.id})>'