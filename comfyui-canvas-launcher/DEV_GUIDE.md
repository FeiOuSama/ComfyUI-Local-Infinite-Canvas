# 开发模式启动说明

## 问题原因

之前运行 `npm run tauri dev` 失败是因为 Windows 下 npm scripts 中的 `tauri` 命令需要明确通过 `npx` 调用。

## 解决方案

现在提供两种启动方式:

### 方式 1: 使用 npm run (推荐)

```bash
cd comfyui-canvas-launcher
npm run tauri:dev
```

### 方式 2: 直接使用 npx

```bash
cd comfyui-canvas-launcher
npx tauri dev
```

### 方式 3: 双击批处理(最简单)

```
双击: comfyui-canvas-launcher/dev.bat
```

## 已修正的文件

1. **package.json**
   - 添加 `tauri:dev` 和 `tauri:build` scripts
   
2. **quick-start.bat** 
   - 改为调用 `npm run tauri:dev`
   
3. **build.bat**
   - 改为调用 `npm run tauri:build`
   
4. **dev.bat** (新增)
   - 最简化版本,直接使用 `npx tauri dev`

## 现在就试试

在 comfyui-canvas-launcher 目录下运行:

```bash
npx tauri dev
```

或者直接双击 `dev.bat`
