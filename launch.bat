@echo off
cd /d "%~dp0"

title OmniSupport AI - Customer Support Agent
color 0B
echo ==================================================
echo   🚀 OMNISUPPORT AI - CUSTOMER SUPPORT AGENT
echo ==================================================
echo.

:: Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo ❌ ERROR: Node.js is not installed on this system!
    echo Please install Node.js from https://nodejs.org/ first.
    pause
    exit /b 1
)

:: Verify dependencies
if not exist node_modules (
    echo [INFO] Installing required dependencies, please wait...
    call npm install
)

echo 🚀 Starting Express backend server...
echo 💡 The browser will open automatically.
echo 💡 Keep this window open while using the application.
echo ==================================================
echo.

node server.js

pause
