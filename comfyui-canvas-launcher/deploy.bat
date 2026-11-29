@echo off
echo ========================================
echo Deploy Launcher to Root Directory
echo ========================================
echo.

cd /d "%~dp0"

set "TARGET_DIR=.."
set "EXE_PATH=src-tauri\target\release\comfyui-canvas-launcher.exe"

if not exist "%EXE_PATH%" (
    echo [ERROR] Build artifact not found: %EXE_PATH%
    echo.
    echo Please run build.bat first
    pause
    exit /b 1
)

echo Source: %EXE_PATH%
echo Target: %TARGET_DIR%
echo.

REM Check for running process
tasklist /FI "IMAGENAME eq comfyui-canvas-launcher.exe" 2>NUL | find /I /N "comfyui-canvas-launcher.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [WARNING] Launcher is running
    echo Terminating old process...
    taskkill /F /IM "comfyui-canvas-launcher.exe" >nul 2>&1
    timeout /t 2 /nobreak >nul
)

copy /Y "%EXE_PATH%" "%TARGET_DIR%\comfyui-canvas-launcher.exe"
if errorlevel 1 (
    echo [ERROR] Copy failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo Deployment complete!
echo ========================================
echo.
echo Launcher copied to:
echo   %TARGET_DIR%\comfyui-canvas-launcher.exe
echo.
echo Usage:
echo   1. Run comfyui-canvas-launcher.exe
echo   2. Click "Start Service"
echo   3. Wait for status: "Service Running"
echo   4. Click "Open Canvas"
echo.
pause
