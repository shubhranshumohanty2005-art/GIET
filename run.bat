@echo off
title AI Interview Platform
echo ====================================
echo   AI Interview Practice Platform
echo ====================================
echo.

:: Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo [INFO] Node.js found: 
node --version

:: Install dependencies if needed
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
)

echo.
echo [INFO] Starting development server...
echo [INFO] Open http://localhost:3000 in your browser
echo [INFO] Press Ctrl+C to stop the server
echo.

call npm run dev
