@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   ComfyUI 本地无限画布 - 启动器
echo ========================================
echo.
echo 正在启动图形界面启动器...
echo.

cd /d "%~dp0"

REM 检查 GUI 启动器是否存在
if not exist "comfyui-canvas-launcher.exe" (
    echo [错误] 找不到 comfyui-canvas-launcher.exe
    echo.
    echo 请确保启动器程序在当前目录下
    pause
    exit /b 1
)

REM 启动 GUI 启动器
start "" "comfyui-canvas-launcher.exe"

echo.
echo GUI 启动器已启动
echo 请在启动器窗口中点击「启动服务」按钮
echo.
timeout /t 2 >nul
