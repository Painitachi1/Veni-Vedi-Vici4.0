@echo off
title VVV Backend
echo Starting VVV Backend...

REM Install dependencies only if node_modules doesn't exist
IF NOT EXIST node_modules (
    echo Installing dependencies...
    npm install
)

REM Start server in a new window
start cmd /k node server.js

REM Wait 3 seconds before opening the browser
timeout /t 3 >nul

REM Open browser automatically
start http://localhost:3000

echo ✅ VVV Backend started! Close this window if you want.
pause
