# Deployment Verification Summary

## CI Pipeline
- Workflow file: `.github/workflows/ci.yml`
- Runs on `ubuntu-latest`, provisions PostgreSQL 16, installs dependencies from `requirements.txt`.
- Steps covered: migrations, Django unit tests, `manage.py check`.
- Frontend build is triggered via Playwright script (`npm run test:ui`) locally; to integrate in CI add: `npm ci`, `npm run build`, `npx playwright test`.

## Docker Image
- `Dockerfile` installs Python 3.11 slim, system dependencies (`build-essential`, `libpq-dev`), project requirements, and runs `entrypoint.sh` before launching Gunicorn.
- `docker-compose.yml` builds the web service, links to PostgreSQL with healthcheck, mounts project source for local iteration.

## Local Verification
- GitHub Actions اکنون شامل build و تست فرانت‌اند (Playwright) است و پس از آن خروجی به `collectstatic` وارد می‌شود.
- Static assets updated via `npm run build` followed by `python manage.py collectstatic --noinput`.
- Docker CLI not available on this host (`docker: command not found`), so runtime verification must be executed on an environment where Docker is installed.
- To validate manually:
  ```bash
  docker compose up --build -d
  docker compose logs web
  docker compose exec web python manage.py migrate
  docker compose exec web python manage.py check --deploy
  ```

## Recommended Next Steps
1. Run the above commands on a Docker-enabled runner or production server.
2. Extend GitHub Actions to include frontend build & Playwright tests (requires `actions/setup-node` and installing browsers via `npx playwright install --with-deps`).
3. Publish container image to registry (e.g., GHCR) as part of release workflow.

## QR Validation
- پس از استقرار، مسیر `http://<HOST>/api/qr/menu/?url=<URL>` را فراخوانی کنید. پاسخ باید `image/png` با وضعیت 200 باشد.
- اگر QR آدرس عمومی ندارد، ابتدا با API `site-settings` مقدار `primary_menu_url` را ثبت کنید تا QR بدون پارامتر سفارشی کار کند.
