# ComfyUI 画布启动器 - 命令速查

## 开发模式(实时预览)

### 在终端运行
```bash
cd comfyui-canvas-launcher
npx tauri dev
```

### 或双击批处理
```
comfyui-canvas-launcher/dev.bat
```

---

## 构建发布版

### 完整构建(exe + 安装包)
```bash
cd comfyui-canvas-launcher
npm run build          # 构建前端
npx tauri build        # 构建 Tauri
```

### 或使用批处理
```
comfyui-canvas-launcher/build.bat
```

---

## 部署到根目录

构建完成后:
```bash
cd comfyui-canvas-launcher
copy src-tauri\target\release\comfyui-canvas-launcher.exe ..
```

或双击:
```
comfyui-canvas-launcher/deploy.bat
```

---

## 常用调试命令

### 检查 Tauri CLI 版本
```bash
npx tauri --version
```

### 检查依赖安装状态
```bash
npm list @tauri-apps/cli
```

### 清理构建缓存
```bash
cd src-tauri
cargo clean
```

### 只构建前端(不启动 Tauri)
```bash
npm run build
```

### 预览构建后的前端
```bash
npm run preview
```

---

## 故障排查

### 问题: "tauri" 不是内部或外部命令
**解决**: 使用 `npx tauri` 而不是直接 `tauri`

### 问题: Rust 编译错误
**解决**: 
1. 检查 Cargo.toml 是否正确
2. 运行 `cargo clean`
3. 重新构建

### 问题: 前端资源 404
**解决**: 
1. 确保 `npm run build` 生成了 `dist/` 目录
2. 检查 `tauri.conf.json` 的 `frontendDist` 配置

### 问题: Node.js 相关错误
**解决**: 删除 `node_modules` 和 `package-lock.json`,重新 `npm install`

---

## 文件结构

```
comfyui-canvas-launcher/
├── dev.bat              ← 快速开发启动
├── build.bat            ← 完整构建
├── deploy.bat           ← 部署到根目录
├── package.json         ← npm 配置
├── vite.config.js       ← Vite 配置
├── index.html           ← 前端入口
├── src/
│   └── main.js          ← 前端逻辑
└── src-tauri/
    ├── Cargo.toml       ← Rust 依赖
    ├── tauri.conf.json  ← Tauri 配置
    └── src/
        └── main.rs      ← Rust 后端
```
