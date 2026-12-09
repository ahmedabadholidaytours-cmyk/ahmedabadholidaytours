@echo off
title Ahmedabad Holiday Tours - Local Server
cd /d "%~dp0"
echo Restarting Ahmedabad Holiday Tours server on port 5000...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"
timeout /t 1 /nobreak >nul
start "" http://localhost:5000
node --watch server/index.js
pause
