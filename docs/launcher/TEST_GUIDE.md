# 启动器测试指南

## 路径问题已修复 ✅

**问题**: 之前找不到 `launcher/start.mjs`
**修复**: 修正了开发/发布环境的路径解析逻辑
**状态**: 已重新编译并部署

---

## 现在开始测试

### 1. 启动启动器

双击根目录的 `comfyui-canvas-launcher.exe`

### 2. 点击「启动服务」

应该看到:
- ❌ 之前: "启动失败: 启动器脚本不存在..."
- ✅ 现在: "启动器已启动,正在拉起服务..."

### 3. 等待服务启动

- 状态指示器从灰色 → 绿色闪烁
- 状态文字: "服务已停止" → "服务运行中"
- 大约需要 15-30 秒

### 4. 打开画布

点击「打开画布」按钮:
- 应在浏览器中打开 http://127.0.0.1:3000
- 画布正常加载

### 5. 停止服务

点击「停止服务」按钮:
- 状态恢复为「服务已停止」
- Node 进程被终止

---

## 如果还有问题

### 问题 A: 仍然提示找不到文件

**可能原因**: exe 不在正确位置
**检查**:
```bash
# exe 必须在这个位置
D:/Code/ComfyUI-Local-Infinite-Canvas/comfyui-canvas-launcher.exe

# 启动器脚本在这里
D:/Code/ComfyUI-Local-Infinite-Canvas/launcher/start.mjs
```

### 问题 B: 启动后一直是「服务已停止」

**可能原因**: 
1. Node.js 未在 PATH 中
2. 启动器脚本执行失败
3. 进程启动了但检测逻辑有问题

**检查**:
```bash
# 1. 验证 Node.js
node --version

# 2. 手动运行启动器看是否有错
cd D:/Code/ComfyUI-Local-Infinite-Canvas
node launcher/start.mjs
```

### 问题 C: 点击「打开画布」无响应

**可能原因**: 浏览器打开失败
**临时方案**: 手动在浏览器访问 http://127.0.0.1:3000

---

## 调试日志位置

- 启动器日志: `launcher/launcher.log`
- Tauri 日志: Windows 事件查看器 / 控制台输出

---

## 开发模式测试

如果要在开发模式下测试路径解析:

```bash
cd comfyui-canvas-launcher
npx tauri dev
```

开发模式下路径是 4 级向上,现在也应该正确了。

---

**下一步**: 双击 exe 开始测试!
