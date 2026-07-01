# backend/app/models/property.py
from app.extensions import db
from sqlalchemy.orm import relationship


class Property(db.Model):
    __tablename__ = 'properties'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    address = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    zones = db.relationship(
        "Zone",
        back_populates="property",
        lazy=True,
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f'<Property {self.name}>'