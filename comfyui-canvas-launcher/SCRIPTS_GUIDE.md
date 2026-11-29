# 构建与部署脚本说明

## 完整构建(前端+后端+安装包)

```
comfyui-canvas-launcher/build.bat
```

**功能**:
1. 检查并安装依赖
2. 构建前端(`npm run build`)
3. 构建 Tauri(`npm run tauri:build`)
4. **自动结束旧进程**
5. **自动部署到根目录**
6. 生成 MSI/NSIS 安装包

**耗时**: 首次约 5 分钟,后续约 30 秒

**适用场景**:
- 修改了前端界面
- 修改了 Tauri 配置
- 需要生成安装包

---

## 开发模式(热重载)

```
comfyui-canvas-launcher/quick-start.bat
```

**功能**:
1. 检查并安装依赖
2. 启动 `tauri dev` 开发模式
3. Vite 热重载 + Tauri 自动刷新

**耗时**: 首次约 3-5 分钟,后续 10-30 秒

**适用场景**:
- 开发前端界面(HTML/CSS/JS)
- 实时预览修改效果
- 调试界面交互

---

## 快速重编译(只编译 Rust)

```
comfyui-canvas-launcher/rebuild-and-restart.bat
```

**功能**:
1. 结束旧启动器进程
2. 只编译 Rust 后端(`cargo build --release`)
3. 部署到根目录
4. **自动启动新版本**

**耗时**: 约 15-30 秒

**适用场景**:
- 只修改了 `src-tauri/src/main.rs`
- 不需要重新构建前端
- **最常用的快速迭代流程**

---

## 单独部署(已编译好,只部署)

```
comfyui-canvas-launcher/deploy.bat
```

**功能**:
1. 检查构建产物是否存在
2. 询问是否结束旧进程
3. 复制 exe 到根目录

**耗时**: 1-2 秒

**适用场景**:
- 刚运行过构建脚本
- 只想重新部署,不重新编译

---

## 文件对照

| 脚本 | 前端构建 | Rust 编译 | 自动部署 | 自动启动 | 生成安装包 | 热重载 |
|------|---------|-----------|---------|----------|-----------|--------|
| build.bat | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| quick-start.bat | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| rebuild-and-restart.bat | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| deploy.bat | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |

---

## 推荐工作流

### 开发前端界面
```bash
cd comfyui-canvas-launcher
quick-start.bat
# 或
npm run tauri:dev
# 修改 index.html 或 src/main.js
# 保存后窗口自动刷新
```

### 开发 Rust 后端
```bash
# 1. 修改 src-tauri/src/main.rs
# 2. 运行:
comfyui-canvas-launcher/rebuild-and-restart.bat
# 3. 新启动器窗口自动打开,测试功能
```

### 发布新版本
```bash
# 生成完整安装包
comfyui-canvas-launcher/build.bat
# 产物:
# - 根目录: comfyui-canvas-launcher.exe
# - 安装包: src-tauri/target/release/bundle/
```

---

## 脚本职责

每个脚本有明确的职责,无重复:

1. **build.bat** → 完整构建发布版
2. **quick-start.bat** → 开发模式(热重载)
3. **rebuild-and-restart.bat** → 快速 Rust 迭代
4. **deploy.bat** → 单独部署

---

## 注意事项

1. **旧进程必须结束**: `rebuild-and-restart.bat` 会自动处理
2. **路径依赖**: 所有脚本必须在 `comfyui-canvas-launcher/` 目录内运行
3. **首次构建慢**: Rust 依赖下载需要时间,后续快很多
4. **热重载开发**: 前端用 `quick-start.bat`,Rust 用 `rebuild-and-restart.bat`
