# backend/app/services/zone_service.py
from typing import Dict, Any
from app.extensions import db
from app.models.zone import Zone
from app.utils.geometry import calculate_polygon_area, geojson_to_polygon
from shapely.errors import ShapelyError


class ZoneValidationError(Exception):
    """Custom exception for zone validation with an HTTP status code."""

    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


def validate_zone(data: Dict[str, Any], is_update: bool = False) -> None:
    """
    Validate zone input data.
    Raises ZoneValidationError with a human‑readable message and HTTP status.
    """
    if not isinstance(data, dict):
        raise ZoneValidationError("Invalid request data.", 400)

    # Polygon validation
    if not is_update or 'polygon' in data:
        polygon = data.get('polygon')
        if not polygon:
            raise ZoneValidationError("A valid polygon is required.", 400)
        try:
            geojson_to_polygon(polygon)
        except (ValueError, ShapelyError) as e:
            raise ZoneValidationError(f"Invalid polygon: {str(e)}", 400)

    # Speed limit validation
    if not is_update:
        if 'speed_limit' not in data or data['speed_limit'] is None:
            raise ZoneValidationError("Speed limit is required.", 400)
    if 'speed_limit' in data and data['speed_limit'] is not None:
        try:
            speed = float(data['speed_limit'])
            if speed <= 0:
                raise ZoneValidationError("Speed limit must be greater than zero.", 400)
        except (TypeError, ValueError):
            raise ZoneValidationError("Speed limit must be a valid number.", 400)

    # Mower count validation (if provided, must be >= 1)
    if not is_update:
        # On creation, mower_count is optional and defaults to 1
        pass
    if 'mower_count' in data and data['mower_count'] is not None:
        try:
            mower_count = int(data['mower_count'])
            if mower_count < 1:
                raise ZoneValidationError("A zone must have at least one assigned mower.", 400)
        except (TypeError, ValueError):
            raise ZoneValidationError("Mower count must be a valid integer.", 400)


def calculate_acreage(geojson_geometry: Dict[str, Any]) -> float:
    """Calculate acreage from a GeoJSON polygon. Raises ValueError on invalid input."""
    return calculate_polygon_area(geojson_geometry)


def calculate_understaffed(zone: Zone) -> bool:
    """
    Business rule: a zone is understaffed if its acreage exceeds
    2 acres per mower (i.e. acreage > mower_count * 2).
    Returns False if acreage is not set.
    """
    if zone.acreage is None:
        return False
    return zone.acreage > (zone.mower_count * 2)


def zone_to_response(zone: Zone) -> Dict[str, Any]:
    """Convert a Zone ORM instance into a JSON‑friendly dictionary."""
    return {
        'id': zone.id,
        'name': zone.name,
        'polygon': zone.polygon,
        'acreage': zone.acreage,
        'mower_count': zone.mower_count,
        'understaffed': calculate_understaffed(zone),
        'speed_limit': zone.speed_limit,
        'status': zone.status,
        'zone_type': zone.zone_type,
    }


def create_zone(property_id: int, data: Dict[str, Any]) -> Zone:
    """Validate input, compute acreage, and persist a new Zone."""
    validate_zone(data, is_update=False)

    acreage = calculate_acreage(data['polygon'])
    mower_count = int(data.get('mower_count') or 1)   # None/missing -> 1
    zone_name = data.get('name', 'Zone')               # safe default

    zone = Zone(
        name=zone_name,
        polygon=data['polygon'],
        speed_limit=float(data['speed_limit']),
        status=data.get('status', 'ACTIVE'),           # consistent uppercase
        zone_type=data.get('zone_type', 'WAREHOUSE'),  # default WAREHOUSE
        property_id=property_id,
        acreage=acreage,
        mower_count=mower_count,
    )
    db.session.add(zone)
    db.session.commit()
    return zone


def update_zone(zone: Zone, data: Dict[str, Any]) -> Zone:
    """Apply validated partial updates to an existing Zone."""
    validate_zone(data, is_update=True)

    if 'name' in data and data['name'] is not None:
        zone.name = data['name']
    if 'polygon' in data and data['polygon'] is not None:
        zone.polygon = data['polygon']
        zone.acreage = calculate_acreage(data['polygon'])
    if 'speed_limit' in data and data['speed_limit'] is not None:
        zone.speed_limit = float(data['speed_limit'])
    if 'status' in data and data['status'] is not None:
        zone.status = data['status']
    if 'zone_type' in data and data['zone_type'] is not None:
        zone.zone_type = data['zone_type']
    if 'mower_count' in data and data['mower_count'] is not None:
        zone.mower_count = int(data['mower_count'])
        if zone.mower_count < 1:
            raise ZoneValidationError("A zone must have at least one assigned mower.", 400)

    db.session.commit()
    return zone


def summary(property_id: int) -> Dict[str, Any]:
    """Aggregate statistics for all zones belonging to a property."""
    zones = Zone.query.filter_by(property_id=property_id).all()

    total_zones = len(zones)
    total_acreage = sum(z.acreage for z in zones if z.acreage is not None)
    total_mowers = sum(z.mower_count for z in zones)
    understaffed_zones = sum(1 for z in zones if calculate_understaffed(z))

    # Safe average speed, skipping None values
    speeds = [z.speed_limit for z in zones if z.speed_limit is not None]
    avg_speed = (sum(speeds) / len(speeds)) if speeds else 0.0

    return {
        'total_zones': total_zones,
        'total_acreage': round(total_acreage, 4),
        'total_mowers': total_mowers,
        'understaffed_zones': understaffed_zones,
        'average_speed_limit': round(avg_speed, 2),
    }