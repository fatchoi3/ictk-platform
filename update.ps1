# update.ps1
# ICTK Platform Update Script
# Usage:
#   .\update.ps1              -> update all
#   .\update.ps1 -Target frontend  -> update frontend only
#   .\update.ps1 -Target backend   -> update backend only

param(
    [string]$Target = "all"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ICTK Platform Update" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Connect to minikube Docker environment
Write-Host "Connecting to minikube Docker environment..." -ForegroundColor Gray
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

# ── Frontend Update ──────────────────────────────────────────────
if ($Target -eq "frontend" -or $Target -eq "all") {
    Write-Host "`nUpdating frontend..." -ForegroundColor Yellow

    Write-Host "  -> Building frontend image..." -ForegroundColor Gray
    docker build -t ictk-frontend:latest ./frontend
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Frontend build failed." -ForegroundColor Red
        exit 1
    }

    Write-Host "  -> Restarting frontend deployment..." -ForegroundColor Gray
    kubectl rollout restart deployment/frontend -n ictk-platform
    kubectl rollout status deployment/frontend -n ictk-platform

    Write-Host "[OK] Frontend updated." -ForegroundColor Green
}

# ── Backend Update ───────────────────────────────────────────────
if ($Target -eq "backend" -or $Target -eq "all") {
    Write-Host "`nUpdating backend..." -ForegroundColor Yellow

    Write-Host "  -> Building backend image..." -ForegroundColor Gray
    docker build -t ictk-backend:latest ./backend
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Backend build failed." -ForegroundColor Red
        exit 1
    }

    Write-Host "  -> Restarting backend deployment..." -ForegroundColor Gray
    kubectl rollout restart deployment/backend -n ictk-platform
    kubectl rollout status deployment/backend -n ictk-platform

    Write-Host "[OK] Backend updated." -ForegroundColor Green
}

Write-Host "`n[OK] Update complete!" -ForegroundColor Green
Write-Host ""