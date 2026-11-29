# ComfyUI 画布启动器 - 使用指南

## 一、快速开始

### 首次使用

1. **确认位置**
   
   本项目必须放在 `ComfyUI-Local-Infinite-Canvas` 目录下:
   ```
   ComfyUI-Local-Infinite-Canvas/
   ├── launcher/           ← 原启动器
   ├── comfyui-gateway/
   ├── infinite-canvas/
   ├── start-local.bat     ← 原批处理脚本
   └── comfyui-canvas-launcher/  ← 本启动器(新)
   ```

2. **运行开发版(推荐先测试)**
   
   双击 `quick-start.bat`,会自动:
   - 检查 Node.js
   - 安装依赖
   - 启动开发模式
   
   首次运行需要下载 Rust 依赖(~5 分钟),后续秒开。

3. **使用启动器**
   
   窗口打开后:
   - 点击「启动服务」→ 等待 10-30 秒
   - 状态变为「服务运行中」后,点击「打开画布」
   - 画布会在浏览器中打开 http://127.0.0.1:3000

## 二、构建独立程序

如果要做成独立 exe,不用每次 `npm run`:

1. 运行 `build.bat`
2. 等待构建完成(首次较慢)
3. 在 `src-tauri/target/release/` 找到 `comfyui-canvas-launcher.exe`
4. 把它复制到 `ComfyUI-Local-Infinite-Canvas` 根目录
5. 双击运行,不再需要 Node 环境和源码

## 三、功能说明

### 主窗口

- **状态指示器**: 绿色闪烁 = 运行中,灰色 = 已停止
- **启动服务**: 调用原 `launcher/start.mjs` 启动完整流程
- **打开画布**: 在系统默认浏览器打开画布地址
- **停止服务**: 停止启动器拉起的服务

### 托盘图标

- 窗口关闭后,程序最小化到系统托盘(不退出)
- 点击托盘图标可重新显示主窗口
- 右键托盘图标 → 退出(未来版本)

### 自动状态监控

- 每 5 秒自动检查服务状态
- 实时更新按钮可用性

## 四、常见问题

### Q: 点击「启动服务」后一直是「服务已停止」?

A: 启动器需要时间拉起 ComfyUI,点击后等待 15-30 秒再观察。

### Q: 提示「Node.js 未安装」?

A: 确保已安装 Node.js 24+,且 `node` 命令在系统 PATH 中。
   在 cmd 运行 `node --version` 验证。

### Q: 构建时报错「failed to run custom build command for tauri-build」?

A: 确保已安装完整的 Rust 工具链:
   ```
   rustup update
   rustup default stable
   ```

### Q: 启动后画布无法访问?

A: 
1. 确认原 `start-local.bat` 能正常工作
2. 手动访问 http://127.0.0.1:3000 检查服务是否真的起来了
3. 查看 `launcher/launcher.log` 确认启动器日志

### Q: 想添加「开机自启」?

A: 右键 exe → 创建快捷方式 → 复制到:
   `C:\Users\<你的用户名>\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`

## 五、开发者模式

如果要修改界面或功能:

1. 编辑 `src/main.js` (前端逻辑) 或 `index.html` (界面)
2. 编辑 `src-tauri/src/main.rs` (后端逻辑)
3. 运行 `npm run tauri dev` 看效果
4. 满意后运行 `build.bat` 构建新版

## 六、技术细节

- **前端**: Vite + 原生 JS (无 React/Vue,保持轻量)
- **后端**: Tauri 2.0 (Rust + WebView2)
- **通信**: Tauri IPC (`invoke` 命令)
- **进程管理**: Rust `std::process::Command` 启动 Node 子进程

打包后的 exe 体积约 8-15 MB,比 Electron 小 10 倍。
