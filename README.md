# CrimeScope AI

Full-stack AI-powered crime analysis and hotspot detection web application.

## Stack

- Frontend: React, Tailwind CSS, Leaflet/OpenStreetMap, Chart.js
- Backend: Node.js, Express.js, JWT authentication
- Database: PostgreSQL
- AI: OpenAI API with a local rule-based fallback
- Reports: PDF and CSV export
- Deployment: Docker Compose

## Quick Start With Docker

```bash
docker compose up --build
```

Open:

- Client: http://localhost:8080
- API health: http://localhost:5000/health

The database schema is initialized from `database/schema.sql`.

## Local Development

1. Start PostgreSQL and create a database:

```bash
createdb crime_db
psql crime_db < database/schema.sql
```

2. Configure the server:

```bash
cp server/.env.example server/.env
```

Update `DATABASE_URL`, `JWT_SECRET`, and optionally `OPENAI_API_KEY`.

3. Install dependencies:

```bash
npm install
npm run install:all
```

4. Run both apps:

```bash
npm run dev
```

Open http://localhost:5173.

## CSV Format

Use the sample file at `database/sample_crimes.csv`.

Required columns:

```csv
crime_type,description,area,address,occurred_at,latitude,longitude,severity
```

Notes:

- `occurred_at` must be a parseable ISO date/time.
- `latitude` and `longitude` must be decimal coordinates.
- `severity` is clamped between `1` and `5`.

## API Overview

All routes except `/health`, `/api/auth/login`, and `/api/auth/register` require:

```http
Authorization: Bearer <jwt>
```

Core endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/crimes`
- `POST /api/crimes`
- `POST /api/crimes/upload`
- `GET /api/crimes/stats`
- `GET /api/crimes/hotspots`
- `GET /api/crimes/export/pdf`
- `GET /api/crimes/export/csv`
- `POST /api/ai/ask`

Supported crime filters:

- `crimeType`
- `area`
- `location`
- `startDate`
- `endDate`

## AI Assistant

Set `OPENAI_API_KEY` in `server/.env` to enable OpenAI responses. Without a key, the assistant still answers common operational questions using local aggregate statistics and hotspot detection.

## Hotspot Detection

The backend groups incidents within a configurable radius using Haversine distance. Defaults:

- `radiusKm=1`
- `minIncidents=3`

Example:

```http
GET /api/crimes/hotspots?radiusKm=1.5&minIncidents=4
```

## Project Structure

```text
client/      React dashboard application
server/      Express API, auth, AI, CSV import, reports
database/    PostgreSQL schema and sample dataset
docs/        Additional project documentation
```

## Production Notes

- Replace `JWT_SECRET` with a long random value.
- Use a managed PostgreSQL instance or durable Docker volume.
- Restrict `CLIENT_URL` and CORS origins to trusted domains.
- Keep `OPENAI_API_KEY` only on the server.
- Put the API behind HTTPS in production.
