@echo off
echo ========================================
echo ComfyUI Canvas Launcher - Build Release
echo ========================================
echo.

cd /d "%~dp0"

echo [1/4] Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)

echo.
echo [2/4] Building frontend...
call npm run build
if errorlevel 1 (
    echo [ERROR] Frontend build failed
    pause
    exit /b 1
)

echo.
echo [3/4] Building Tauri application...
call npm run tauri:build
if errorlevel 1 (
    echo [ERROR] Tauri build failed
    pause
    exit /b 1
)

echo.
echo [4/4] Deploying to root directory...
set "EXE_PATH=src-tauri\target\release\comfyui-canvas-launcher.exe"
set "TARGET_DIR=.."

if not exist "%EXE_PATH%" (
    echo [ERROR] Build artifact not found: %EXE_PATH%
    pause
    exit /b 1
)

REM Check and kill old process
tasklist /FI "IMAGENAME eq comfyui-canvas-launcher.exe" 2>NUL | find /I /N "comfyui-canvas-launcher.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo.
    echo [WARNING] Launcher is running, terminating...
    taskkill /F /IM "comfyui-canvas-launcher.exe" >nul 2>&1
    timeout /t 2 /nobreak >nul
)

echo Copying to: %TARGET_DIR%\comfyui-canvas-launcher.exe
copy /Y "%EXE_PATH%" "%TARGET_DIR%\comfyui-canvas-launcher.exe"
if errorlevel 1 (
    echo [ERROR] Deployment failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo Build and deployment complete!
echo ========================================
echo.
echo Artifacts:
echo   - Source: %CD%\%EXE_PATH%
echo   - Deployed: %TARGET_DIR%\comfyui-canvas-launcher.exe
echo.
echo Packages: src-tauri\target\release\bundle\
echo   - MSI: ComfyUI Canvas Launcher_0.1.0_x64_zh-CN.msi
echo   - NSIS: ComfyUI Canvas Launcher_0.1.0_x64-setup.exe
echo.
echo Next: Run comfyui-canvas-launcher.exe in root directory
echo.
pause
