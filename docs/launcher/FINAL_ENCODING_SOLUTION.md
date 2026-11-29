# 批处理脚本乱码最终解决方案

## 问题现象

虽然脚本能正常执行,但中文显示为乱码:
```
ComfyUI 鏡 鬵糢 饋 鬵 ? 鏡 鯻 嬶 饋鯻 鏡 饋鬵 ?
```

## 根本原因

**Windows cmd 的代码页与批处理文件编码不匹配**

- Windows 中文版默认代码页: **936 (GBK)**
- 批处理文件保存为: **UTF-8**
- 结果: 中文乱码

## 最终解决方案

**改用纯英文,彻底避免编码问题**

### 修改后的脚本(英文版):

```batch
@echo off
echo ========================================
echo ComfyUI Canvas Launcher - Build Release
echo ========================================

[1/4] Checking dependencies...
[2/4] Building frontend...
[3/4] Building Tauri application...
[4/4] Deploying to root directory...
```

---

## 为什么改用英文?

### ❌ 中文版的问题

1. **编码冲突**
   - UTF-8 文件 + GBK 窗口 = 乱码
   - GBK 文件 + UTF-8 窗口 = 乱码
   - 无法同时兼容所有 Windows 配置

2. **代码页切换问题**
   - `chcp 65001` 在某些系统上导致命令解析错误
   - `chcp 936` 在 UTF-8 系统上同样有问题

3. **文件编辑问题**
   - 不同编辑器默认编码不同
   - 保存时容易改变编码

### ✅ 英文版的优势

1. **纯 ASCII 字符**
   - 在任何代码页下都显示正常
   - 不受编码影响

2. **兼容性好**
   - 在所有 Windows 版本正常
   - 中文版、英文版、国际版都能用

3. **易维护**
   - 不用担心编码问题
   - 任何编辑器打开都不会乱码

---

## 已修改的文件

| 文件 | 状态 | 说明 |
|------|-----|------|
| build.bat | ✅ 英文版 | 完整构建+部署 |
| rebuild-and-restart.bat | ✅ 英文版 | 快速重编译 |
| deploy.bat | ✅ 英文版 | 单独部署 |
| quick-start.bat | ✅ 英文版 | 开发模式 |

---

## 使用方法

### 现在直接运行即可,不会再有乱码:

**方式 1: 双击**(推荐)
```
直接双击 rebuild-and-restart.bat
```

**方式 2: Windows cmd**
```cmd
cd /d D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
rebuild-and-restart.bat
```

---

## 应该看到的输出

```
========================================
Quick Rebuild and Restart
========================================

[1/4] Checking for old process...
[INFO] No running process found

[2/4] Building Rust backend...
   Compiling comfyui-canvas-launcher v0.1.0
   Finished release profile [optimized] in 18.50s

[3/4] Deploying to root directory...
[OK] Deployed to root directory

[4/4] Starting new version...

========================================
Done!
========================================
```

**完全没有乱码!** ✅

---

## 其他选择(如果你坚持要中文)

### 方案 1: 使用 PowerShell 脚本(.ps1)

PowerShell 对 UTF-8 支持更好,可以考虑改用 .ps1 文件。

### 方案 2: 保存为 GBK 编码

如果必须用中文批处理:
1. 在 VS Code 或 Notepad++ 中打开 .bat
2. 另存为,选择 **GBK / ANSI** 编码
3. 移除 `chcp` 命令

---

## 总结

**问题**: Windows 批处理中文编码兼容性差
**解决**: 改用纯英文,彻底避免编码问题
**状态**: ✅ 所有脚本已改为英文版

**现在可以正常使用,不会再有任何乱码!**
