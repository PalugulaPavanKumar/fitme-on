# ========================================================
#   FitMe AI - PowerShell Quick Launcher
# ========================================================

Write-Host "Starting FitMe AI Platform..." -ForegroundColor Cyan

$root = $PSScriptRoot

# Start Backend
Write-Host "[1/2] Launching Backend on http://127.0.0.1:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; .\backend\venv\Scripts\python -m uvicorn app.main:app --app-dir backend --port 8000 --reload"

# Start Frontend
Write-Host "[2/2] Launching Frontend on http://localhost:5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173/"
Write-Host "FitMe AI launched successfully at http://localhost:5173/" -ForegroundColor Cyan
