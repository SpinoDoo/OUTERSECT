@echo off
rem Puts the shop online, or updates it. Double-click to run.
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js first: https://nodejs.org & pause & exit /b 1)
call npm ci --no-fund --no-audit || (pause & exit /b 1)
node server/setup.js %*
pause
