@echo off
chcp 65001 >nul
echo.
echo ========================================
echo 清理启动器编译缓存(保留源码)
echo ========================================
echo.

cd /d "%~dp0\comfyui-canvas-launcher"

echo [1/3] 清理 Rust 编译缓存...
if exist "src-tauri\target" (
    rmdir /s /q "src-tauri\target"
    echo [✓] 已删除 src-tauri\target\ (约 3+ GB)
) else (
    echo [i] target 目录不存在
)

echo.
echo [2/3] 清理 Node 依赖...
if exist "node_modules" (
    rmdir /s /q "node_modules"
    echo [✓] 已删除 node_modules\ (约 50-100 MB)
) else (
    echo [i] node_modules 目录不存在
)

echo.
echo [3/3] 清理前端构建产物...
if exist "dist" (
    rmdir /s /q "dist"
    echo [✓] 已删除 dist\
) else (
    echo [i] dist 目录不存在
)

echo.
echo ========================================
echo 清理完成!
echo ========================================
echo.
echo 保留内容:
echo   - 源代码 (src/, src-tauri/src/)
echo   - 配置文件 (package.json, Cargo.toml, etc.)
echo   - 文档 (README.md, etc.)
echo.
echo 如需重新构建:
echo   cd comfyui-canvas-launcher
echo   npm install
echo   npm run tauri:build
echo.
pause
