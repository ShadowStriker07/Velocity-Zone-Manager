from app import create_app
from app.extensions import db
from app.models.property import Property
from app.services.zone_service import create_zone


def seed_database():
    if Property.query.first():
        print("Database already seeded.")
        return

    property_obj = Property(
        name="Demo Property",
        address="Bengaluru Demo Campus"
    )

    db.session.add(property_obj)
    db.session.commit()

    zones = [
        {
            "name": "Zone 1",
            "zone_type": "Fairway",
            "speed_limit": 10,
            "status": "ACTIVE",
            "mower_count": 2,
            "polygon": {
                "type": "Polygon",
                "coordinates": [[
                    [77.5900, 12.9700],
                    [77.5910, 12.9700],
                    [77.5910, 12.9710],
                    [77.5900, 12.9710],
                    [77.5900, 12.9700]
                ]]
            }
        },
        {
            "name": "Zone 2",
            "zone_type": "Rough",
            "speed_limit": 8,
            "status": "ACTIVE",
            "mower_count": 1,
            "polygon": {
                "type": "Polygon",
                "coordinates": [[
                    [77.5920, 12.9700],
                    [77.5930, 12.9700],
                    [77.5930, 12.9710],
                    [77.5920, 12.9710],
                    [77.5920, 12.9700]
                ]]
            }
        },
        {
            "name": "Zone 3",
            "zone_type": "Perimeter",
            "speed_limit": 6,
            "status": "ACTIVE",
            "mower_count": 1,
            "polygon": {
                "type": "Polygon",
                "coordinates": [[
                    [77.5940, 12.9700],
                    [77.5950, 12.9700],
                    [77.5950, 12.9710],
                    [77.5940, 12.9710],
                    [77.5940, 12.9700]
                ]]
            }
        }
    ]

    for zone in zones:
        create_zone(property_obj.id, zone)

    print("✅ Demo seed data created.")


if __name__ == "__main__":
    app = create_app()

    with app.app_context():
        seed_database()