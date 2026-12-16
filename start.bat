@echo off
echo ========================================================
echo   Starting FitMe AI - Virtual Outfit Try-On Platform
echo ========================================================
echo.

:: Check for Python
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not found in PATH. Please install Python 3.10+
    pause
    exit /b 1
)

:: Check for Node.js
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not found in PATH. Please install Node.js 18+
    pause
    exit /b 1
)

echo [1/2] Starting Backend Server (http://127.0.0.1:8000)...
start "FitMe AI - Backend Server" cmd /k "cd /d "%~dp0" && backend\venv\Scripts\python -m uvicorn app.main:app --app-dir backend --port 8000 --reload"

echo [2/2] Starting Frontend App (http://localhost:5173)...
start "FitMe AI - Frontend App" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================================
echo   FitMe AI is launching!
echo   Open your browser at: http://localhost:5173/
echo ========================================================
echo.
timeout /t 3 >nul
start http://localhost:5173/
