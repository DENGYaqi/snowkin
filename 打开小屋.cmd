@echo off
cd /d "%~dp0"
curl.exe --max-time 2 --silent --fail http://127.0.0.1:4768/ | findstr.exe /c:"star.svg" >nul
if not errorlevel 1 (
    start "" "http://127.0.0.1:4768/"
    exit /b
)
node node_modules\vite\bin\vite.js preview --open --host 127.0.0.1 --port 4768 --strictPort
if errorlevel 1 pause
