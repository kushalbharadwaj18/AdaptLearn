@echo off
echo ========================================
echo   Adaptive Learning System - Server
echo ========================================
echo.
echo Starting MongoDB (if installed locally)...
net start MongoDB 2>nul
if errorlevel 1 (
    echo MongoDB service not started - using Atlas cloud
) else (
    echo MongoDB service started
)
echo.
echo Starting Node.js server...
node server.js
