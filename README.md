# 🚀 Velocity Zone Manager

A full-stack web application for managing mowing properties and operational zones. Users can create properties, draw GeoJSON polygons on an interactive map, calculate acreage, manage mowing zones, and visualize zone statistics.

---

# Features

## Authentication
- User Registration
- User Login
- JWT Authentication
- Protected API Routes

## Property Management
- Create Property
- Update Property
- Delete Property
- List Properties

## Zone Management
- Draw Polygon on Map
- Save Zone
- Edit Zone
- Delete Zone
- Auto Acreage Calculation
- Understaffed Zone Detection
- Average Speed Limit
- Zone Summary Dashboard

## GeoJSON
- Import GeoJSON
- Export GeoJSON
- Polygon Rendering
- Zoom to All Zones

## Dashboard
- Total Zones
- Total Acreage
- Total Mowers
- Understaffed Zones
- Average Speed Limit

---

# Tech Stack

## Frontend
- React
- TypeScript
- Vite
- Material UI
- OpenLayers
- Axios

## Backend
- Flask
- Flask SQLAlchemy
- Flask JWT Extended
- Flask Migrate
- Flask CORS
- Shapely

## Database
- PostgreSQL

## DevOps
- Docker
- Docker Compose

---

# Project Structure

```
Velocity Zone Manager
│
├── frontend
│   ├── src
│   ├── public
│   ├── Dockerfile
│   └── package.json
│
├── backend
│   ├── app
│   │   ├── models
│   │   ├── routes
│   │   ├── services
│   │   ├── utils
│   │   └── extensions.py
│   │
│   ├── migrations
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app.py
│
├── docker-compose.yml
└── README.md
```

---

# Database

PostgreSQL is used for storing:

- Users
- Properties
- Zones

Polygon geometry is stored as GeoJSON.

Acreage is calculated using Shapely.

---

# API Endpoints

## Authentication

POST

```
/api/auth/register
```

POST

```
/api/auth/login
```

---

## Properties

GET

```
/api/properties/
```

POST

```
/api/properties/
```

PUT

```
/api/properties/{id}
```

DELETE

```
/api/properties/{id}
```

---

## Zones

GET

```
/api/zones/
```

POST

```
/api/zones/
```

PUT

```
/api/zones/{id}
```

DELETE

```
/api/zones/{id}
```

GET

```
/api/zones/summary/{property_id}
```

---

# Docker Setup

## Clone Repository

```bash
git clone <repository-url>
cd Velocity-Zone-Manager
```

---

## Build Containers

```bash
docker compose up --build
```

---

## Run Database Migration

```bash
docker exec -it velocity-backend flask db upgrade
```

---

## Register User

```http
POST /api/auth/register
```

Example

```json
{
  "username":"admin",
  "email":"admin@test.com",
  "password":"123456"
}
```

---

## Login

```http
POST /api/auth/login
```

---

# Environment Variables

Create backend/.env

```env
SECRET_KEY=velocity-secret-key

JWT_SECRET_KEY=jwt-secret-key

DATABASE_URL=postgresql://postgres:postgres@db:5432/velocity
```

---

# Testing

The following functionality has been manually tested.

✅ User Registration

✅ User Login

✅ JWT Authentication

✅ Property CRUD

✅ Zone CRUD

✅ Polygon Drawing

✅ Polygon Editing

✅ Polygon Deletion

✅ GeoJSON Import

✅ GeoJSON Export

✅ Dashboard Summary

✅ Docker Build

---

# AI Workflow

AI was used as an engineering assistant for:

- debugging Docker setup
- fixing JWT authentication
- validating GeoJSON payloads
- improving React components
- debugging Flask API integration

All generated suggestions were manually reviewed, tested, and modified before being committed.

---

# Future Improvements

- Zone Conflict Detection
- Property Search & Filter
- Mowing Path Simulation
- Unit Tests
- CI/CD Pipeline

---

# Author

Ashish Singh

B.Tech CSE (AI & ML)

Axis Institute of Technology and Management

Kanpur, India