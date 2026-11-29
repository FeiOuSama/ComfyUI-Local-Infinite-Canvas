@echo off
echo ========================================
echo ComfyUI Canvas Launcher - Dev Mode
echo ========================================
echo.

cd /d "%~dp0"

echo [1/2] Checking dependencies...
if not exist "node_modules" (
    echo First run, installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)
echo [OK] Dependencies ready

echo.
echo [2/2] Starting dev mode...
echo.
echo Note: First run will download Rust dependencies (few minutes)
echo       Window will open automatically when ready
echo.
call npm run tauri:dev

pause
