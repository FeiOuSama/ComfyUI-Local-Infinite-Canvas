@echo off
echo.
echo ========================================
echo Quick Rebuild and Restart
echo ========================================
echo.

cd /d "%~dp0"

REM 1. Kill old process
echo [1/4] Checking for old process...
tasklist /FI "IMAGENAME eq comfyui-canvas-launcher.exe" 2>NUL | find /I /N "comfyui-canvas-launcher.exe">NUL
if "%ERRORLEVEL%"=="0" (
    taskkill /F /IM "comfyui-canvas-launcher.exe" >nul 2>&1
    echo [OK] Old process terminated
    timeout /t 1 /nobreak >nul
) else (
    echo [INFO] No running process found
)

REM 2. Build Rust backend
echo.
echo [2/4] Building Rust backend...
cargo build --release --manifest-path=src-tauri\Cargo.toml
if errorlevel 1 (
    echo [ERROR] Build failed
    pause
    exit /b 1
)

REM 3. Deploy
echo.
echo [3/4] Deploying to root directory...
copy /Y "src-tauri\target\release\comfyui-canvas-launcher.exe" "..\comfyui-canvas-launcher.exe"
if errorlevel 1 (
    echo [ERROR] Deployment failed
    pause
    exit /b 1
)
echo [OK] Deployed to root directory

REM 4. Start
echo.
echo [4/4] Starting new version...
start "" "..\comfyui-canvas-launcher.exe"

echo.
echo ========================================
echo Done!
echo ========================================
echo.
echo Launcher window should open now
echo If not, manually run: comfyui-canvas-launcher.exe in root
echo.
timeout /t 3 /nobreak >nul
