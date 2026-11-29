@echo off
chcp 65001 >nul
echo ====== 测试 build.bat 关键步骤 ======
echo.

cd /d "%~dp0"

echo [测试 1/4] 检查依赖...
if not exist "node_modules" (
    echo [X] node_modules 不存在
    exit /b 1
) else (
    echo [✓] node_modules 存在
)

echo.
echo [测试 2/4] 测试前端构建命令...
call npm run build >nul 2>&1
if errorlevel 1 (
    echo [X] npm run build 失败
    exit /b 1
) else (
    echo [✓] npm run build 成功
)

echo.
echo [测试 3/4] 测试 tauri:build 命令识别...
call npm run tauri:build -- --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm run tauri:build 命令无法识别
    exit /b 1
) else (
    echo [✓] npm run tauri:build 命令可识别
)

echo.
echo [测试 4/4] 检查路径逻辑...
set "EXE_PATH=src-tauri\target\release\comfyui-canvas-launcher.exe"
if exist "%EXE_PATH%" (
    echo [✓] exe 文件存在: %EXE_PATH%
) else (
    echo [i] exe 文件不存在(正常,因为没有完整构建)
)

echo.
echo ====== 测试完成 ======
echo 所有关键步骤验证通过
echo.
