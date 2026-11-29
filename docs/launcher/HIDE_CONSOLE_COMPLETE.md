# 隐藏控制台窗口 - 完整解决方案

## 当前状况分析

启动时出现的多个控制台窗口:

1. **启动器的 Node.js 进程** (launcher/start.mjs)
   - ✅ 已修改 Rust 代码,添加 `CREATE_NO_WINDOW` 标志
   - 重新编译后将隐藏

2. **ComfyUI 进程窗口** (Python)
   - ⚠️ 当前 `launcher/start.mjs` 设置为 `windowsHide: false`
   - **原因**: 便于看 ComfyUI 的输出和错误
   - **可选**: 可以改为 `true` 完全隐藏

3. **网关进程** (Node.js)
   - ✅ 已设置 `windowsHide: true`
   - 不显示窗口

4. **画布服务** (Node.js)
   - ✅ 已设置 `windowsHide: true`
   - 不显示窗口

---

## 方案对比

### 方案 A: 只显示启动器窗口(推荐)

**保留**:
- ✅ 启动器 GUI 窗口

**隐藏**:
- ❌ 启动器后台进程
- ❌ 网关进程
- ❌ 画布服务
- ⚠️ **ComfyUI 进程**(可选)

**优势**:
- 界面干净
- ComfyUI 窗口可选保留(便于调试)

**修改**:
1. 重新编译启动器(已修改 main.rs)
2. 可选:修改 `launcher/start.mjs` 594/597 行改为 `windowsHide: true`

---

### 方案 B: 完全隐藏所有控制台

**显示**:
- ✅ 启动器 GUI 窗口

**隐藏**:
- ❌ 所有后台进程
- ❌ ComfyUI 进程

**优势**:
- 完全没有黑窗口
- 桌面最干净

**劣势**:
- ComfyUI 出错时不容易发现
- 需要通过日志文件调试

**修改**:
1. 重新编译启动器
2. 修改 `launcher/start.mjs` 594/597 行:
```javascript
// 594 行改为:
child = spawn(plan.file, [], { ...options, windowsHide: true });

// 597 行改为:
child = spawn(comspec, ["/d", "/s", "/c", plan.file], { ...options, windowsHide: true });
```

---

## 推荐配置(方案 A)

### 步骤 1: 重新编译启动器

```cmd
cd D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
rebuild-and-restart.bat
```

这会应用 `main.rs` 的修改,隐藏启动器后台进程。

---

### 步骤 2: (可选)完全隐藏 ComfyUI

如果你不需要看 ComfyUI 的输出:

**修改 `launcher/start.mjs`**:

找到 594 和 597 行,改为:
```javascript
// Line 594
child = spawn(plan.file, [], { ...options, windowsHide: true });

// Line 597
child = spawn(comspec, ["/d", "/s", "/c", plan.file], { ...options, windowsHide: true });
```

**不需要重新编译启动器**,直接生效。

---

## 效果对比

### 修改前(当前):
```
┌─────────────────┐
│ 启动器 GUI      │  ← 需要这个
└─────────────────┘

┌─────────────────┐
│ CMD: launcher   │  ← 不需要
└─────────────────┘

┌─────────────────┐
│ CMD: ComfyUI    │  ← 可能需要(调试用)
└─────────────────┘

┌─────────────────┐
│ CMD: 网关       │  ← 不需要(已隐藏)
└─────────────────┘

┌─────────────────┐
│ CMD: 画布       │  ← 不需要(已隐藏)
└─────────────────┘
```

### 修改后(方案 A):
```
┌─────────────────┐
│ 启动器 GUI      │  ← 只有这个
└─────────────────┘

┌─────────────────┐
│ CMD: ComfyUI    │  ← 可选保留
└─────────────────┘
```

### 修改后(方案 B):
```
┌─────────────────┐
│ 启动器 GUI      │  ← 只有这个!
└─────────────────┘
```

---

## 查看日志和调试

隐藏控制台后,如何调试?

### 方法 1: 查看日志文件
```
launcher/launcher.log
```

所有输出都记录在这里。

### 方法 2: 任务管理器
- 查看进程是否在运行
- `node.exe` = launcher 进程
- `python.exe` = ComfyUI 进程

### 方法 3: 检查端口
```cmd
netstat -ano | findstr ":8188"  # ComfyUI
netstat -ano | findstr ":8190"  # 网关
netstat -ano | findstr ":3000"  # 画布
```

---

## 实际执行

### 最简单方案(推荐):

**只重新编译启动器**:
```cmd
cd D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
rebuild-and-restart.bat
```

**效果**:
- 隐藏启动器后台进程
- 保留 ComfyUI 窗口(便于调试)
- 网关和画布已经是隐藏的

**窗口数量**: 2 个(启动器 + ComfyUI)

---

### 完全干净方案:

**1. 重新编译启动器**
**2. 修改 `launcher/start.mjs` 594/597 行**

**效果**:
- 只显示启动器 GUI
- 所有控制台完全隐藏

**窗口数量**: 1 个(只有启动器)

---

## 我的建议

**先用方案 A**(只重新编译):
- 保留 ComfyUI 窗口
- 便于调试和查看状态
- 已经减少了大部分黑窗口

**如果觉得还是太多**,再用方案 B(完全隐藏):
- 修改 `launcher/start.mjs`
- 彻底干净

---

**当前状态**: main.rs 已修改,等待重新编译
**下一步**: 运行 `rebuild-and-restart.bat`
