@echo off
title NovaMed - Project Launcher
color 0A

echo.
echo  ==========================================
echo       NovaMed - Starting Project...
echo  ==========================================
echo.

:: Step 1: Start MongoDB
echo  [1/3] Starting MongoDB...
net start MongoDB >nul 2>&1
if %errorlevel% == 0 (
    echo        MongoDB started successfully!
) else (
    echo        MongoDB is already running or started.
)

echo.

:: Step 2: Start Backend Server in new window
echo  [2/3] Starting Backend Server...
start "NovaMed Backend" cmd /k "cd /d "D:\ملفات برمجه\novamed\backEnd" && node server.js"

:: Wait 2 seconds for server to start
timeout /t 2 /nobreak >nul

echo        Backend running on http://localhost:5000
echo.

:: Step 3: Open Frontend in Browser
echo  [3/3] Opening Frontend in Browser...
start "" "D:\ملفات برمجه\novamed\frontEnd\index.html"

echo.
echo  ==========================================
echo       Project is running successfully!
echo  ==========================================
echo.
echo   Backend  : http://localhost:5000
echo   Frontend : frontEnd\index.html
echo.
echo  Press any key to exit this window...
pause >nul
