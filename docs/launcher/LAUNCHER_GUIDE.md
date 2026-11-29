# ComfyUI 画布启动器 - 快速使用指南

## ✅ 构建已完成

启动器已成功构建并部署到项目根目录。

## 使用方法

### 1. 启动应用

双击根目录下的 `comfyui-canvas-launcher.exe`

### 2. 启动服务

在启动器窗口中:
1. 点击「启动服务」按钮
2. 等待 10-30 秒(首次启动 ComfyUI 需要时间)
3. 状态指示器变为绿色闪烁,显示「服务运行中」

### 3. 打开画布

点击「打开画布」按钮,会在浏览器中自动打开 http://127.0.0.1:3000

### 4. 停止服务

使用完毕后,点击「停止服务」按钮

### 5. 托盘功能

- 关闭主窗口后,程序最小化到系统托盘(不退出)
- 点击托盘图标可重新显示主窗口
- 要完全退出,在主窗口点击「停止服务」后再关闭

## 文件说明

### 根目录
- `comfyui-canvas-launcher.exe` - 启动器主程序(12 MB)

### comfyui-canvas-launcher/ 目录
- `src-tauri/target/release/comfyui-canvas-launcher.exe` - 未打包版本
- `src-tauri/target/release/bundle/msi/` - MSI 安装包(4.2 MB)
- `src-tauri/target/release/bundle/nsis/` - NSIS 安装包(2.8 MB)

## 优势

相比原 `start-local.bat`:
- ✅ 一键启动,无需每次找批处理文件
- ✅ 实时状态监控
- ✅ 托盘常驻,快速访问
- ✅ 可设置开机自启(右键 exe → 创建快捷方式 → 放入启动文件夹)
- ✅ 界面友好,操作清晰

## 常见问题

**Q: 启动器显示「Node.js 未安装」?**
A: 确保 Node.js 在系统 PATH 中,在 cmd 运行 `node --version` 验证。

**Q: 点击启动后一直显示「服务已停止」?**
A: 启动器需要时间拉起 ComfyUI,耐心等待 15-30 秒。

**Q: 画布无法访问?**
A: 检查原 `start-local.bat` 是否能正常工作,查看 `launcher/launcher.log` 日志。

## 技术细节

- 体积: 12 MB(未打包)
- 技术: Tauri 2.0 + Rust + WebView2
- 相比 Electron: 体积小 90%,内存占用低
