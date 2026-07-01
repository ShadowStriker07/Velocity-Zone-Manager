# backend/app/utils/geometry.py
from shapely.geometry import Polygon, shape
from typing import Dict, Any
import math

SQ_METERS_TO_ACRES = 1 / 4046.8564224


def geojson_to_polygon(geojson_geometry: Dict[str, Any]) -> Polygon:
    """
    Convert a GeoJSON geometry dict (type 'Polygon') into a Shapely Polygon.
    Only the exterior ring is considered; interior rings are ignored for area.
    """
    if not geojson_geometry or geojson_geometry.get('type') != 'Polygon':
        raise ValueError("GeoJSON geometry must be of type 'Polygon'")
    coordinates = geojson_geometry.get('coordinates')
    if not coordinates or not isinstance(coordinates, list) or len(coordinates) == 0:
        raise ValueError("Polygon coordinates are missing or empty")
    # shape() creates a Shapely object directly from a GeoJSON-like dict
    return shape(geojson_geometry)


def calculate_polygon_area(geojson_geometry: Dict[str, Any]) -> float:
    """
    Calculate the area of a GeoJSON polygon in acres.
    Uses Shapely for geometry manipulation. Assumes WGS84 (EPSG:4326) coordinates.
    Area is computed in square metres using a cylindrical equal‑area approximation,
    then converted to acres.
    """
    try:
        polygon = geojson_to_polygon(geojson_geometry)
    except Exception as e:
        raise ValueError(f"Invalid GeoJSON polygon: {str(e)}")

    # Use the centroid latitude to scale longitude degrees to metres
    centroid = polygon.centroid
    lat_rad = math.radians(centroid.y)
    m_per_deg_lon = 111320.0 * math.cos(lat_rad)
    m_per_deg_lat = 111320.0

    # Extract exterior coordinates and project them to a local Cartesian plane
    coords = list(polygon.exterior.coords)
    if len(coords) < 3:
        raise ValueError("Polygon must have at least 3 vertices")

    x = [(lon - coords[0][0]) * m_per_deg_lon for lon, _ in coords]
    y = [(lat - coords[0][1]) * m_per_deg_lat for _, lat in coords]

    # Shoelace formula for area
    area_sqm = 0.0
    n = len(x)
    for i in range(n):
        j = (i + 1) % n
        area_sqm += x[i] * y[j]
        area_sqm -= x[j] * y[i]
    area_sqm = abs(area_sqm) / 2.0

    return area_sqm * SQ_METERS_TO_ACRES