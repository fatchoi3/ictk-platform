# cleanup.ps1
# ICTK Platform Cleanup Script

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Red
Write-Host "  ICTK Platform Cleanup" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red

$confirm = Read-Host "Are you sure you want to delete all resources? (y/n)"
if ($confirm -ne "y") {
    Write-Host "Cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host "`nDeleting namespace ictk-platform..." -ForegroundColor Yellow
kubectl delete namespace ictk-platform --ignore-not-found

Write-Host "Stopping minikube..." -ForegroundColor Yellow
minikube stop

Write-Host "`n[OK] Cleanup complete!" -ForegroundColor Green
Write-Host ""