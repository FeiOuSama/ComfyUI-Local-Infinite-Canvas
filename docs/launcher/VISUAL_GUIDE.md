# 批处理脚本正确执行方式(图文教程)

---

## 🚫 你现在的问题

**执行环境**: Git Bash
**现象**: 
```
'[圓鐘◇]' 不是内部或外部命令
'编缫?' 不是内部或外部命令
...大量乱码和错误
```

**原因**: Git Bash 不能执行 Windows .bat 文件!

---

## ✅ 解决方案 1: 双击执行(最简单)

### 步骤:

1️⃣ **打开文件资源管理器**
   - 按 `Win + E`

2️⃣ **进入目录**
   ```
   D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
   ```

3️⃣ **双击你想要的脚本**
   - `build.bat` → 完整构建(1-5分钟)
   - `rebuild-and-restart.bat` → 快速重编译(15-30秒,推荐)
   - `quick-start.bat` → 开发模式
   - `deploy.bat` → 单独部署

4️⃣ **看到这个窗口就对了** ✅
   ```
   ========================================
   ComfyUI 画布启动器 - 构建发布版
   ========================================
   
   [1/4] 检查依赖...
   ```

---

## ✅ 解决方案 2: 使用 Windows cmd

### 步骤:

1️⃣ **打开 cmd**
   - 按 `Win + R`
   - 输入 `cmd`
   - 回车

2️⃣ **进入目录**
   ```cmd
   cd /d D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
   ```

3️⃣ **执行脚本**
   ```cmd
   build.bat
   ```
   
   或者快速重编译:
   ```cmd
   rebuild-and-restart.bat
   ```

---

## ✅ 解决方案 3: 在 Git Bash 中调用 cmd

如果你就是想在 Git Bash 中操作:

```bash
# 在 Git Bash 中执行
cd /d/Code/ComfyUI-Local-Infinite-Canvas/comfyui-canvas-launcher

# 通过 cmd 执行脚本
cmd.exe /c build.bat
```

---

## 📊 环境对比表

| 操作 | Git Bash | Windows cmd | 双击 |
|------|----------|-------------|------|
| 执行 .bat | ❌ 乱码报错 | ✅ 正常 | ✅ 正常 |
| 执行 .sh | ✅ 正常 | ❌ 不识别 | ❌ 不识别 |
| 便捷性 | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 🎯 推荐操作(从易到难)

### 1. 双击 rebuild-and-restart.bat (⭐⭐⭐⭐⭐ 推荐)
- **时间**: 15-30秒
- **用途**: 重新编译 Rust + 自动启动
- **场景**: 修改了代码,想快速测试

### 2. 双击 build.bat
- **时间**: 1-5分钟
- **用途**: 完整构建 + 生成安装包
- **场景**: 发布新版本

### 3. 双击 quick-start.bat
- **时间**: 10-30秒启动
- **用途**: 开发模式,热重载
- **场景**: 开发界面,实时预览

### 4. 双击 deploy.bat
- **时间**: 1-2秒
- **用途**: 单独部署已构建的 exe
- **场景**: 刚构建完,只需重新复制

---

## 🔍 如何确认执行成功?

### ✅ 成功的标志:

```cmd
========================================
ComfyUI 画布启动器 - 构建发布版
========================================

[1/4] 检查依赖...
(如果需要)正在安装依赖...

[2/4] 构建前端...
vite v5.4.21 building for production...
✓ built in 67ms

[3/4] 构建 Tauri 应用...
Compiling comfyui-canvas-launcher...
Finished release profile

[4/4] 自动部署到根目录...
复制到: ..\comfyui-canvas-launcher.exe

========================================
构建并部署完成！
========================================
```

### ❌ 失败的标志(Git Bash):

```
'[圓鐘◇]' 不是内部或外部命令
'编缫?' 不是内部或外部命令
...各种乱码
```

---

## 💡 为什么会这样?

### .bat 文件是什么?

- **全称**: Windows Batch File
- **格式**: Windows cmd 专用脚本
- **编码**: 通常是 GBK(中文 Windows)
- **解释器**: cmd.exe

### Git Bash 是什么?

- **性质**: Unix-like shell 环境
- **基于**: MSYS2 / Cygwin
- **命令**: Linux 风格(`ls`, `cd`, `cat` 等)
- **不兼容**: Windows 批处理命令

### 为什么不兼容?

1. **命令不同**: Git Bash 不认识 `chcp`, `echo.` 等 Windows 命令
2. **语法不同**: `@echo off` 在 Git Bash 中被当作普通命令
3. **编码不同**: GBK 编码在 Git Bash 下显示为乱码

---

## 📝 总结

**现状**: 你在 Git Bash 中执行 .bat,导致大量错误
**原因**: Git Bash 不支持 Windows 批处理文件
**解决**: 
1. ⭐⭐⭐⭐⭐ **双击 rebuild-and-restart.bat**(最快最简单)
2. ⭐⭐⭐ 在 Windows cmd 中执行
3. ⭐⭐ 在 Git Bash 中用 `cmd.exe /c xxx.bat`

**脚本本身完全正确,只是执行环境不对!**
