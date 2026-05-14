# deploy.ps1
# ICTK Platform Deployment Script
# Run as Administrator

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ICTK Platform Deployment Start" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# ── Step 1. Environment Check ────────────────────────────────────
Write-Host "`n[1/7] Checking environment..." -ForegroundColor Yellow

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Docker is not installed." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command minikube -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] minikube is not installed." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command kubectl -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] kubectl is not installed." -ForegroundColor Red
    exit 1
}

Write-Host "[OK] Environment check passed." -ForegroundColor Green

# ── Step 2. Start minikube ───────────────────────────────────────
Write-Host "`n[2/7] Starting minikube..." -ForegroundColor Yellow

$minikubeStatus = minikube status --format='{{.Host}}' 2>$null
if ($minikubeStatus -ne "Running") {
    minikube start --driver=docker
} else {
    Write-Host "[OK] minikube is already running." -ForegroundColor Green
}

# Connect to minikube Docker environment
Write-Host "Connecting to minikube Docker environment..." -ForegroundColor Gray
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
Write-Host "[OK] minikube Docker environment connected." -ForegroundColor Green

# ── Step 3. Build Docker Images ──────────────────────────────────
Write-Host "`n[3/7] Building Docker images..." -ForegroundColor Yellow

Write-Host "  -> Building frontend image..." -ForegroundColor Gray
docker build -t ictk-frontend:latest ./frontend/first-step-prac
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Frontend build failed." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Frontend image built." -ForegroundColor Green

Write-Host "  -> Building backend image..." -ForegroundColor Gray
docker build -t ictk-backend:latest ./backend
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Backend build failed." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Backend image built." -ForegroundColor Green

# ── Step 4. Enable Ingress ───────────────────────────────────────
Write-Host "`n[4/7] Enabling Ingress..." -ForegroundColor Yellow
minikube addons enable ingress
Write-Host "[OK] Ingress enabled." -ForegroundColor Green

# ── Step 5. Deploy Kubernetes Resources ─────────────────────────
Write-Host "`n[5/7] Deploying Kubernetes resources..." -ForegroundColor Yellow

Write-Host "  -> Applying namespace..." -ForegroundColor Gray
kubectl apply -f k8s/namespace.yaml

Write-Host "  -> Applying configmap..." -ForegroundColor Gray
kubectl apply -f k8s/configmap.yaml

Write-Host "  -> Applying secret..." -ForegroundColor Gray
kubectl apply -f k8s/secret.yaml

Write-Host "  -> Deploying database..." -ForegroundColor Gray
kubectl apply -f k8s/database/

Write-Host "  -> Waiting for MySQL to be ready (max 2 min)..." -ForegroundColor Gray
kubectl wait --for=condition=ready pod -l app=mysql `
    -n ictk-platform --timeout=120s

Write-Host "  -> Deploying backend..." -ForegroundColor Gray
kubectl apply -f k8s/backend/

Write-Host "  -> Waiting for backend to be ready (max 2 min)..." -ForegroundColor Gray
kubectl wait --for=condition=ready pod -l app=backend `
    -n ictk-platform --timeout=120s

Write-Host "  -> Deploying frontend..." -ForegroundColor Gray
kubectl apply -f k8s/frontend/

Write-Host "  -> Applying ingress..." -ForegroundColor Gray
kubectl apply -f k8s/ingress.yaml

Write-Host "[OK] Kubernetes deployment complete." -ForegroundColor Green

# ── Step 6. Configure hosts file ────────────────────────────────
Write-Host "`n[6/7] Configuring hosts file..." -ForegroundColor Yellow

$minikubeIp = minikube ip
$hostsPath = "C:\Windows\System32\drivers\etc\hosts"
$hostsContent = Get-Content $hostsPath -Raw

if ($hostsContent -notmatch "ictk\.local") {
    Add-Content -Path $hostsPath -Value "`n$minikubeIp ictk.local"
    Write-Host "[OK] Added ictk.local to hosts file. (IP: $minikubeIp)" -ForegroundColor Green
} else {
    Write-Host "[OK] ictk.local already exists in hosts file." -ForegroundColor Green
}

# ── Step 7. Show Deployment Result ──────────────────────────────
Write-Host "`n[7/7] Deployment result:" -ForegroundColor Yellow
kubectl get all -n ictk-platform

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Deployment Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Frontend : http://ictk.local" -ForegroundColor Cyan
Write-Host "  Backend  : http://ictk.local/api" -ForegroundColor Cyan
Write-Host "  Dashboard: minikube dashboard" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[IMPORTANT] Open a new terminal and run:" -ForegroundColor Yellow
Write-Host "  minikube tunnel" -ForegroundColor White
Write-Host ""