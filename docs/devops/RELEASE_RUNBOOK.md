# Release & Rollback Runbook — Profile-Web (Apple Liquid Glass)

## 1. Pre-Release Checklist
- [x] QA Sign-off granted (`docs/qa/QA_REPORT_LIQUID_GLASS.md` — 0 Critical/Major/Minor bugs).
- [x] Automated QA & DevOps tests pass (`python3 -m unittest discover -s tests -v`).
- [ ] CI pipeline green (`npm run lint`, `npx tsc --noEmit`, `npm run build`).
- [ ] Dependency & container scan reviewed (`npm audit --audit-level=high`, Trivy scan).
- [ ] Environment secrets configured securely via `.env` / GitHub Secrets (never committed to Git).

## 2. Health Check Endpoint
- **Endpoint**: `GET /api/health` (`src/app/api/health/route.ts`)
- **Expected Response (`200 OK`)**:
  ```json
  {
    "status": "ok",
    "service": "profile-web",
    "timestamp": "2026-12-31T00:00:00.000Z",
    "uptimeSeconds": 12
  }
  ```
- Used by Docker `HEALTHCHECK`, `docker-compose.yml`, and CI/CD smoke tests.

## 3. Staging Deployment & Smoke Test
```bash
# Build versioned image
export IMAGE_TAG=$(git rev-parse --short HEAD)
docker compose build web
docker compose up -d

# Verify container health
docker compose ps
curl -fsS http://127.0.0.1:3000/api/health
curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/
curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/about
curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/cv
```

## 4. Human Approval Gate #2 (Production Release)
Production deployment is **strictly gated** by GitHub Environment `production` (Required Reviewers). Do **not** deploy to production without explicit human approval after staging smoke tests pass.

## 5. Rollback Procedure
If post-deploy `/api/health` fails or UI degradation is detected:

### Option A: Immediate Container Image Rollback (< 1 min)
```bash
export IMAGE_TAG=<LAST_KNOWN_GOOD_TAG>
docker compose up -d --no-build web
curl -fsS http://127.0.0.1:3000/api/health
```

### Option B: Git Revert & Redeploy
```bash
git revert --no-edit HEAD
git push origin main
```
