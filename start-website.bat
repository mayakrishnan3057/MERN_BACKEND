@echo off
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing dependencies for the first run...
  call npm.cmd install
  if errorlevel 1 (
    echo Dependency install failed. Please check your internet connection and run npm install manually.
    pause
    exit /b 1
  )
)
start "CodeRoom API" cmd /k "set API_PORT=5011&& node server/index.js"
timeout /t 2 /nobreak >nul
start "CodeRoom Frontend" cmd /k "npm.cmd run dev -- --host 127.0.0.1 --port 5185"
echo Check the Frontend terminal for the URL. Vite uses port 5185 by default and picks a free port when that one is occupied.
