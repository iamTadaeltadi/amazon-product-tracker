## Mini Amazon Product Pipeline & Dashboard

This project collects Amazon product data, processes it, stores it in PostgreSQL, and visualizes trends on a modern React dashboard.

### Tech Stack
- Backend: Node.js, Express, TypeScript
- Scraper/Pipeline: Node.js (Cheerio), optional scheduler (node-cron)
- DB: SQLite (dev), Prisma ORM
- Frontend: React, Vite, TypeScript, Tailwind CSS, Recharts

### Monorepo Layout
- `backend/` – API, Prisma schema/migrations, scraper, pipeline
- `frontend/` – React dashboard
- `docker-compose.yml` – PostgreSQL service
- `.env.example` – environment template

### Quick Start
1) Prereqs: Node 18+, Docker, Docker Compose
2) Copy envs:
```
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
3) Start DB:
```
docker compose up -d
```
4) Install deps and setup DB:
```
cd backend && npm install && npx prisma migrate dev && npm run seed && cd ..
cd frontend && npm install && cd ..
```
5) Run services:
```
cd backend && npm run dev
```
Open a new terminal:
```
cd frontend && npm run dev
```
Frontend runs on `http://localhost:5173`, backend on `http://localhost:4000`.

### Pipeline
- Add product URLs (or ASINs) via POST `/api/products`.
- Scheduler (optional) updates prices periodically.

### Notes on Amazon Data
Direct scraping can be unreliable due to anti-bot measures and TOS. This project includes a basic HTML parser using a desktop User-Agent. You may encounter 429 rate limits if making too many requests.

### Recording (7–10 min) – Suggested Script
1) Overview of goals and architecture diagram (frontend ↔ backend ↔ DB; pipeline)
2) Walk through `docker-compose.yml` and Prisma schema
3) Show backend endpoints, scraper, and pipeline flow
4) Show frontend UI: table, filters, charts
5) Run end-to-end: add a product, fetch, view dashboard
6) Improvements with more time (see below)

### Improvements With More Time
- Robust scraping (rotating proxies, headless browser fallback)
- Product Advertising API integration
- Alerting (price drop notifications)
- Role-based auth and multi-tenant projects
- Advanced analytics (moving averages, anomalies)
- CI/CD and cloud deployment (AWS/GCP)


