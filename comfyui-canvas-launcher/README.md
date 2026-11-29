# ComfyUI 画布启动器 (Tauri 版)

原生桌面应用外壳,替代批处理脚本启动。

## 功能

- 一键启动 ComfyUI + 网关 + 画布服务
- 系统托盘图标,方便快速访问
- 状态实时监控
- 一键打开画布界面
- 优雅停止服务

## 开发

### 环境要求

- Node.js 24+
- Rust + Cargo (已安装)
- 项目必须放在 ComfyUI-Local-Infinite-Canvas 根目录下

### 安装依赖

```bash
# 安装前端依赖
cd comfyui-canvas-launcher
npm install

# Rust 依赖会在首次构建时自动下载
```

### 开发模式运行

```bash
npm run tauri dev
```

### 构建发布版

```bash
npm run tauri build
```

构建产物在 `src-tauri/target/release/`:
- `comfyui-canvas-launcher.exe`: 主程序
- `bundle/`: 安装包 (msi/nsis)

## 使用

### 开发环境

1. 确保当前目录结构:
   ```
   ComfyUI-Local-Infinite-Canvas/
   ├── launcher/
   │   └── start.mjs
   ├── comfyui-gateway/
   ├── infinite-canvas/
   └── comfyui-canvas-launcher/  ← 本项目
   ```

2. 运行 `npm run tauri dev`

### 发布环境

将构建后的 `comfyui-canvas-launcher.exe` 复制到 `ComfyUI-Local-Infinite-Canvas` 根目录,双击运行。

## 架构

- **前端**: Vite + 原生 JS (无框架,轻量)
- **后端**: Tauri 2.0 + Rust
- **启动逻辑**: 调用原 `launcher/start.mjs`

Rust 后端负责:
- 启动/停止 Node.js 子进程
- 托盘图标管理
- 系统 API 调用

前端界面负责:
- 显示状态
- 接收用户操作
- 通过 Tauri IPC 调用后端命令

## 注意事项

1. Node.js 必须在系统 PATH 中
2. 首次启动需要时间拉起 ComfyUI
3. 托盘图标点击可重新显示主窗口
4. 关闭主窗口不会退出程序(最小化到托盘)
