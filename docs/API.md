# API Reference

Base URL: `/api`

## Authentication

### Register

`POST /auth/register`

```json
{
  "name": "Analyst",
  "email": "analyst@example.com",
  "password": "password123"
}
```

### Login

`POST /auth/login`

```json
{
  "email": "analyst@example.com",
  "password": "password123"
}
```

Both endpoints return:

```json
{
  "token": "jwt",
  "user": {
    "id": "uuid",
    "name": "Analyst",
    "email": "analyst@example.com"
  }
}
```

## Crimes

### List Crimes

`GET /crimes?crimeType=Burglary&area=Downtown&startDate=2026-01-01&endDate=2026-12-31`

### Create Crime

`POST /crimes`

```json
{
  "crime_type": "Burglary",
  "description": "Residential break-in",
  "area": "Downtown",
  "address": "101 Market St",
  "occurred_at": "2026-01-12T21:15:00Z",
  "latitude": 40.7128,
  "longitude": -74.006,
  "severity": 4
}
```

### Upload CSV

`POST /crimes/upload`

Send multipart form-data with a `file` field containing a CSV.

### Stats

`GET /crimes/stats`

Returns total crimes and grouped counts by type, area, and month.

### Hotspots

`GET /crimes/hotspots?radiusKm=1&minIncidents=3`

Returns clustered incident centers.

### Export

`GET /crimes/export/pdf`

`GET /crimes/export/csv`

Both support the same filters as the crime list endpoint.

## AI Assistant

`POST /ai/ask`

```json
{
  "question": "Which area has the highest crime?"
}
```

The assistant receives aggregate dataset context, not raw SQL access.
