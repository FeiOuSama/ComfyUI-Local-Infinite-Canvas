# 批处理脚本执行环境问题

## 问题现象

在命令行执行 `build.bat` 时出现大量错误:
```
'[圓鐘◇]' 不是内部或外部命令,也不是可运行的程序或批处理文件。
'编缫?' 不是内部或外部命令...
'ak' 不是内部或外部命令...
```

## 根本原因

✅ **脚本本身没有问题**
❌ **执行环境错误**: 在 **Git Bash** 下执行了 Windows 批处理文件

### 为什么会这样?

1. **Git Bash** 是一个 Unix-like shell 环境
2. `.bat` 文件是 **Windows cmd** 专用格式
3. Git Bash 尝试解析 `.bat` 文件时:
   - 把 `@echo off` 当作命令执行
   - 中文字符乱码
   - Windows 命令(如 `chcp`, `echo.`)无法识别

---

## 解决方案

### 方式 1: 使用 Windows cmd (推荐)

**步骤**:
1. 按 `Win + R`
2. 输入 `cmd` 回车
3. 进入目录:
   ```cmd
   cd /d D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
   ```
4. 执行脚本:
   ```cmd
   build.bat
   ```

---

### 方式 2: 双击执行 (最简单)

**直接在文件资源管理器中双击**:
```
D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher\build.bat
```

脚本会自动在 cmd 环境下运行。

---

### 方式 3: 在 Git Bash 中调用 cmd

如果必须在 Git Bash 下:
```bash
cd /d/Code/ComfyUI-Local-Infinite-Canvas/comfyui-canvas-launcher
cmd.exe /c build.bat
```

**说明**: `cmd.exe /c` 会启动 Windows cmd 执行脚本

---

## 对比

| 环境 | .bat 文件 | .sh 文件 |
|------|----------|----------|
| **Windows cmd** | ✅ 可执行 | ❌ 不可执行 |
| **Git Bash** | ❌ 不可执行 | ✅ 可执行 |
| **PowerShell** | ✅ 可执行 | ❌ 不可执行 |

---

## 验证正确的执行方式

### 在 Windows cmd 下执行应该看到:

```
========================================
ComfyUI 画布启动器 - 构建发布版
========================================

[1/4] 检查依赖...
[2/4] 构建前端...
[3/4] 构建 Tauri 应用...
[4/4] 自动部署到根目录...

========================================
构建并部署完成！
========================================
```

### 而不是:

```
'[圓鐘◇]' 不是内部或外部命令...  ← Git Bash 乱码
'编缫?' 不是内部或外部命令...      ← Git Bash 乱码
```

---

## 快速操作指南

### 推荐: 双击执行

1. 打开文件资源管理器
2. 进入 `D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher`
3. 双击你要执行的脚本:
   - `build.bat` → 完整构建
   - `rebuild-and-restart.bat` → 快速重编译
   - `quick-start.bat` → 开发模式
   - `deploy.bat` → 单独部署

---

## 常见误区

### ❌ 错误方式
```bash
# 在 Git Bash 中
$ ./build.bat
# 结果: 乱码和错误
```

### ✅ 正确方式
```cmd
REM 在 Windows cmd 中
D:\> cd D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
D:\...\comfyui-canvas-launcher> build.bat
```

或

```
直接双击 build.bat
```

---

## 总结

**问题**: 在错误的 shell 环境(Git Bash)执行 Windows 批处理文件
**解决**: 使用 Windows cmd 或直接双击

**脚本本身完全正确,只是执行环境不对!**
