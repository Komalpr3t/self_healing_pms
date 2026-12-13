# Self-Healing PMS (Project Management System)

A cloud-native, microservices-based Project Management System with JWT authentication, event-driven activity & notification tracking, Prometheus/Grafana observability, Kubernetes self-healing probes, and automated Alertmanager remediation.

## Architecture

```mermaid
flowchart LR
    UI["React SPA + Nginx Gateway (:3001 / :80)"]
    UI -->|/api/auth| Auth["auth-service (:4001)"]
    UI -->|/api/projects| Proj["project-service (:4002)"]
    UI -->|/api/tasks| Task["task-service (:4003)"]
    UI -->|/api/activities| Act["activity-service (:4004)"]
    UI -->|/api/notifications| Notif["notification-service (:4005)"]
    UI -->|/api/healing| Heal["self-healing-controller (:5000)"]

    Proj -->|PROJECT_CREATED / UPDATED| Act
    Task -->|TASK_CREATED / UPDATED / COMPLETED / DELETED| Act
    Task -->|Task Alerts| Notif
    Heal -->|System Alerts| Notif

    Auth & Proj & Task & Act & Notif --> DB[("PostgreSQL 15 (:5432)")]
    Prom["Prometheus (:9090)"] -->|Scrape /metrics| Auth & Proj & Task & Act & Notif & Heal
    Prom --> AM["Alertmanager (:9093)"]
    AM -->|POST /webhook| Heal
    Grafana["Grafana (:3002)"] --> Prom
```

## Components

| Component | Port | Description |
| --- | --- | --- |
| `frontendv` | `3001` (Compose) / `80` | React 19 + Vite UI with Nginx SPA routing & reverse proxy |
| `auth-service` | `4001` | User registration, login (JWT), profile & password management |
| `project-service` | `4002` | JWT-protected project CRUD + activity logging |
| `task-service` | `4003` | JWT-protected task CRUD + activity & notification dispatching |
| `activity-service` | `4004` | Project activity timeline & audit log |
| `notification-service` | `4005` | User & system notification inbox |
| `self-healing-controller` | `5000` | Alertmanager webhook receiver triggering K8s deployment rollout restarts |
| `prometheus` / `alertmanager` / `grafana` | `9090` / `9093` / `3002` | Metrics scraping, alerting rules, and pre-provisioned dashboards |

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` (optional for local defaults):
   ```bash
   cp .env.example .env
   ```
2. Build and start the full stack:
   ```bash
   docker compose up --build
   ```
3. Open the application:
   - **Frontend UI**: http://localhost:3001
   - **Prometheus**: http://localhost:9090
   - **Alertmanager**: http://localhost:9093
   - **Grafana**: http://localhost:3002 (`admin` / `admin`)

## Local Development (Without Docker)

Start PostgreSQL using [docker/init.sql](docker/init.sql), configure `.env` inside each service directory, and run:

```bash
# Backend services (in separate terminals)
cd services/auth-service && npm run dev
cd services/project-service && npm run dev
cd services/task-service && npm run dev
cd services/activity-service && npm run dev
cd services/notification-service && npm run dev

# Self-healing controller
cd monitoring/self-healing && npm start

# Frontend
cd frontendv && npm run dev
```

## Running Tests & Verification

```bash
# Frontend lint, unit tests, and production build
cd frontendv && npm run lint && npm test && npm run build

# Microservice unit/integration tests
for svc in auth-service project-service task-service activity-service notification-service; do
  (cd "services/$svc" && npm test)
done

# Self-healing controller tests
cd monitoring/self-healing && npm test

# Validate Kubernetes & Helm configurations
kubectl kustomize k8s
helm lint helm/self-healing-pms
```

## Kubernetes, Helm & Terraform Deployment

- **Plain Kubernetes / Kustomize**:
  ```bash
  kubectl apply -k k8s/
  ```
- **Helm Chart**:
  ```bash
  helm upgrade --install self-healing-pms ./helm/self-healing-pms \
    --namespace self-healing-pms --create-namespace
  ```
- **Terraform (AWS VPC + EKS + RDS + Helm)**:
  ```bash
  cd terraform
  cp terraform.tfvars.example terraform.tfvars
  terraform init && terraform plan && terraform apply
  ```

## Observability & Self-Healing Endpoints

Every backend microservice exposes:
- `GET /health` — Full status including DB connectivity, uptime, and RSS memory
- `GET /health/live` — Kubernetes liveness probe
- `GET /health/ready` — Kubernetes readiness probe (`200` when DB is reachable, `503` otherwise)
- `GET /metrics` — Prometheus metrics (`http_requests_total`, `http_request_duration_seconds`, `service_db_up`, `process_resident_memory_bytes`, `process_uptime_seconds`)
