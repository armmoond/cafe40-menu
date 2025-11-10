# Cafe Menu Platform — Architecture Overview

## High-Level Components
- **Backend (`cafe_backend/`, `menu/`)**: Django REST Framework with JWT auth, PostgreSQL, Sentry hooks, drf-spectacular docs, QR endpoint, admin customizations.
- **Frontend Customer App (`frontend-react/src/components/`, `CustomerHome.tsx`)**: React + Vite PWA consuming REST API, includes menu grid, seasonal highlights, QR generator, contact section.
- **Management Console (`frontend-react/src/admin/`)**: Auth-protected React panel (login, dashboard, categories, dietary tags, menu manager, site settings) using shared Axios client with token storage.
- **Operations (`ops/`)**: CI/CD, Lighthouse, k6 load tests, Postman collection, deployment notes.
- **Scripts (`scripts/`)**: Helper scripts for randomized localhost dev servers (`dev_frontend.sh`, `dev_backend.sh`).

## API Surface
- `/api/categories/`, `/api/dietary-tags/`, `/api/menu-items/`, `/api/site-settings/`
  - `IsAuthenticatedOrReadOnly` for most; `SiteSettings` locked to admin.
  - QR endpoint `/api/qr/menu/` accessible anonymously.
- JWT endpoints `/api/token/`, `/api/token/refresh/` (SimpleJWT).

## Data Models
- `Category`: name, description, display order, active flag.
- `DietaryTag`: name, slug, description, badge color.
- `MenuItem`: category FK, pricing (base/dynamic), seasonal window, availability, m2m tags, image.
- `SiteSettings`: single-instance brand configuration (menu URL, announcement, contact info).

## Frontend State & Data Fetching
- `@tanstack/react-query` centralizes REST calls; caching on keys like `['menu-items']`, `['admin','menu']`.
- Axios client injects `Authorization` header when admin JWT present (`localStorage`).
- Forms leverage controlled state with basic validation; seasonal toggles guard required fields.

## Security & Dev Workflow
- Development scripts bind to `127.0.0.1` with randomized ports.
- `.editorconfig` standardizes indentation/newlines across editors (including Cursor).
- GitHub Actions workflow: Python deps → Node deps → Vite build → Playwright tests → Django migrate/test/collectstatic/check.

## Next Steps for Team A
1. Expand admin console (editing existing entries, bulk actions, media uploads).
2. Wire refresh-token flow in Axios (call `/token/refresh/` on 401).
3. Harden deployment (Docker runtime validation, Sentry DSN, environment-specific settings module).
4. Maintain this document as new modules/components are added.

---

## Team A — Phase 2 Microservices Blueprint

### Shared Principles
- **Runtime:** Python 3.13, FastAPI, uvicorn workers behind a reverse proxy (nginx/Traefik).
- **Contracts:** REST/JSON with OpenAPI definitions; sync calls through API Gateway, async events via message bus (`Redis Streams` or `RabbitMQ`).
- **Observability:** OpenTelemetry traces + Prometheus metrics + structured logging (`loguru`) shipped to ELK/Sentry.
- **Security:** JWT (SimpleJWT-compatible) for customer/admin auth, mTLS for service-to-service if run across hosts, rate limiting (`fastapi-limiter`) on public endpoints.

### API Gateway
- **Role:** Single entrypoint, request routing, auth verification, aggregation.
- **Stack:** FastAPI router with `httpx.AsyncClient` for downstream calls; integrates caching layer (Redis) for read-heavy menu endpoints.
- **Endpoints:** `/menu`, `/menu/<id>`, `/pricing/quote`, `/recommendations`.

### Menu Service
- **Role:** Source of truth for categories, items, dietary tags. Migrates existing Django models via `alembic`.
- **Store:** PostgreSQL; SQLAlchemy models mirroring Django schema.
- **Endpoints:** CRUD for categories/tags/items, asset upload proxy to existing media bucket.
- **Future:** gRPC facade for internal calls if latency becomes critical.

### Pricing Service
- **Role:** Dynamic price computation (time-of-day, demand, seasonal rules).
- **Tech:** FastAPI + `pydantic` rules engine; optional ML hooks using `scikit-learn`/`pandas`.
- **Data:** Reads from Menu Service, persists rule definitions in Postgres table (`pricing_rules`), caches live adjustments in Redis.
- **Endpoints:** `/price/quote`, `/price/rules`, `/price/rules/<id>`.

### Dietary Tagging Service
- **Role:** Tag suggestion and compliance validation.
- **Tech:** FastAPI + `spaCy` lightweight NLP; background tasks with `dramatiq` worker for batch tagging.
- **Endpoints:** `/tags/suggest`, `/tags/validate`.
- **Data:** Shares tag catalog with Menu Service via event sync; stores analytics in lightweight SQLite or Postgres schema.

### Recommendation Service
- **Role:** Seasonal and personalized recommendations; begins rule-based, evolves to ML.
- **Tech:** FastAPI + `fastapi-cache` + `httpx` for cross-service data; optional recommender model persisted via `pickle`/`mlflow`.
- **Endpoints:** `/recommendations/current`, `/recommendations/personalized`.
- **Events:** Consumes order/menu events from message bus to refine models.

### Admin Service
- **Role:** Authentication, role management, admin dashboards.
- **Tech:** FastAPI + `SQLAlchemy` + `python-jose` for JWT issuing/refresh; integrates with existing React admin frontend.
- **Endpoints:** `/auth/login`, `/auth/refresh`, `/admin/permissions`, `/admin/activity`.

### Integration Service
- **Role:** Orchestrates third-party hooks (payment, loyalty, analytics).
- **Patterns:** Outbox table for reliable event delivery; background workers for retries.
- **Endpoints:** `/integrations/webhooks/<partner>`, `/integrations/status`.

### Implementation Roadmap
1. **Service Contracts:** Finalize OpenAPI specs and shared `schemas` package.
2. **Base Template:** Scaffold FastAPI project template (config, logging, health checks).
3. **Menu Service Migration:** Port Django models into SQLAlchemy; expose CRUD for the React apps.
4. **Gateway MVP:** Route existing frontend traffic through gateway, fallback to Django until parity achieved.
5. **Observability Stack:** Deploy Prometheus + Grafana dashboards; configure Sentry DSN per service.
6. **CI/CD:** Extend GitHub Actions to lint/test each service and build Docker images with multi-stage builds.

این نقشه‌ی راه با خلاصه‌ی تیم A همسو است و اجرای گام‌به‌گام آن، مهاجرت پروژه‌ی فعلی به معماری میکروسرویس‌های لوکس و مقیاس‌پذیر را ممکن می‌کند.
