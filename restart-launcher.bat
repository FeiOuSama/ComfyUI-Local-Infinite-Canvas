@echo off
chcp 65001 >nul
echo.
echo ========================================
echo 重启启动器
echo ========================================
echo.

echo [1/2] 结束旧进程...
tasklist | findstr "comfyui-canvas-launcher.exe" >nul
if %errorlevel% equ 0 (
    taskkill /F /IM comfyui-canvas-launcher.exe >nul 2>&1
    echo [✓] 已结束旧进程
    timeout /t 2 >nul
) else (
    echo [i] 未发现运行中的进程
)

echo.
echo [2/2] 启动新版本...
start "" "%~dp0comfyui-canvas-launcher.exe"

echo.
echo [✓] 启动器已重新启动
echo.
timeout /t 2 >nul
