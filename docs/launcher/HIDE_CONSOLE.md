# 隐藏控制台窗口

## 问题

启动器会打开多个黑色控制台窗口:
- 启动器自己的 Node.js 进程
- ComfyUI 进程
- 网关进程
- 画布服务进程

这些窗口会遮挡桌面。

---

## 解决方案

### 1. 启动器进程隐藏(已修改)

**修改位置**: `src-tauri/src/main.rs`

**添加的代码**:
```rust
#[cfg(windows)]
let child = {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    
    Command::new("node")
        .arg(launcher_path)
        .current_dir(root_dir)
        .creation_flags(CREATE_NO_WINDOW)  // 隐藏控制台
        .spawn()
        .map_err(|e| format!("启动失败: {}", e))?
};
```

**效果**: 启动器调用的 Node.js 进程不再显示黑窗口

---

### 2. ComfyUI 和网关的控制台(需要修改 launcher/start.mjs)

这些进程是由 `launcher/start.mjs` 启动的,也需要添加隐藏标志。

**修改方法**:

在 `launcher/start.mjs` 中,所有 `spawn()` 调用添加:
```javascript
const child = spawn(command, args, {
  cwd: workDir,
  detached: false,
  windowsHide: true,  // 添加这行,隐藏 Windows 控制台
  stdio: ['ignore', 'pipe', 'pipe']
});
```

---

### 3. 完全后台运行(可选)

如果想完全隐藏所有输出:

**方式 A**: 修改 `launcher/start.mjs`
- 所有 `spawn()` 添加 `windowsHide: true`

**方式 B**: 使用 Windows 服务
- 将启动器注册为 Windows 服务
- 完全在后台运行

**方式 C**: 使用启动器托盘
- 保持启动器窗口
- 其他进程在后台
- 通过托盘图标管理

---

## 重新编译

修改 `main.rs` 后需要重新编译:

```cmd
cd D:\Code\ComfyUI-Local-Infinite-Canvas\comfyui-canvas-launcher
rebuild-and-restart.bat
```

或者:
```cmd
cargo build --release --manifest-path=src-tauri\Cargo.toml
copy /Y src-tauri\target\release\comfyui-canvas-launcher.exe ..
```

---

## 效果

### 修改前:
- ❌ 启动器窗口
- ❌ Node.js launcher 窗口
- ❌ ComfyUI 窗口  
- ❌ 网关窗口
- ❌ 画布服务窗口

### 修改后:
- ✅ 启动器窗口(主界面)
- ❌ 其他所有黑窗口都隐藏

---

## 查看日志

隐藏控制台后,如何查看日志?

**方法 1**: 查看日志文件
```
launcher/launcher.log
```

**方法 2**: 在启动器界面添加日志查看功能
- 可以在启动器窗口中添加"查看日志"按钮
- 读取 `launcher.log` 并显示

**方法 3**: 任务管理器
- 查看进程是否在运行
- 检查 CPU/内存占用

---

## 注意事项

1. **调试时**: 建议暂时不隐藏控制台,方便看错误
2. **发布版**: 隐藏所有控制台,提供日志查看功能
3. **进程管理**: 确保停止服务时能正确终止所有子进程

---

## 下一步优化建议

1. **添加日志查看器**
   - 在启动器界面添加"查看日志"按钮
   - 实时显示 `launcher.log` 内容

2. **添加系统托盘**
   - 最小化到托盘而不是任务栏
   - 右键菜单:启动/停止/查看日志/退出

3. **添加通知**
   - 服务启动成功时弹出通知
   - 出错时显示错误提示

---

**当前状态**: 启动器已修改,重新编译后生效
