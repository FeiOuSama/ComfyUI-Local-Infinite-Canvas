# 项目结构说明

## 根目录文件

### 启动相关
- `comfyui-canvas-launcher.exe` - **GUI 启动器**(推荐)
- `start.bat` - 快速启动脚本(调用 GUI 启动器)
- `start-local.bat` - (已废弃,移至 scripts/deprecated/)

### 文档
- `README.md` - 项目主文档
- `LAUNCHER.md` - 启动器使用指南
- `CHANGELOG.md` - 更新日志
- `NOTICE.md` - 法律声明
- `THIRD_PARTY_NOTICES.md` - 第三方许可

### 配置
- `VERSION` - 版本号文件
- `update.json` - 更新配置

---

## 目录结构

```
ComfyUI-Local-Infinite-Canvas/
│
├── 🚀 comfyui-canvas-launcher.exe    启动器主程序
├── 📄 start.bat                      快速启动脚本
├── 📖 LAUNCHER.md                    启动器文档
├── 📖 README.md                      主文档
│
├── launcher/                         原启动器(Node.js)
│   ├── start.mjs                    启动逻辑
│   ├── config.json                  配置文件
│   └── launcher.log                 运行日志
│
├── comfyui-canvas-launcher/         启动器源码
│   ├── src-tauri/                   Rust 后端
│   │   ├── src/main.rs             主程序
│   │   ├── Cargo.toml              依赖配置
│   │   └── target/release/         编译产物
│   ├── src/                         前端源码
│   │   └── main.js                 界面逻辑
│   ├── index.html                   界面 HTML
│   ├── dev.bat                      开发模式启动
│   ├── build.bat                    构建脚本
│   ├── deploy.bat                   部署脚本
│   ├── README.md                    开发文档
│   ├── DEV_GUIDE.md                 开发指南
│   └── COMMANDS.md                  命令速查
│
├── comfyui-gateway/                 网关服务
├── infinite-canvas/                 画布前端
├── assistant/                       画布修复助手
├── tools/                           工具脚本
│
├── docs/                            文档目录
│   └── launcher/                    启动器文档
│       ├── BUILD_FIX_REPORT.md     构建修复记录
│       ├── PATH_FIX_REPORT.md      路径修复记录
│       ├── TEST_GUIDE.md           测试指南
│       └── LAUNCHER_GUIDE.md       完整指南
│
└── scripts/                         脚本目录
    └── deprecated/                  已废弃脚本
        └── start-local.bat         旧启动脚本
```

---

## 文件用途

### 用户相关
- **comfyui-canvas-launcher.exe**: 日常使用的启动器
- **start.bat**: 快速启动(会调用 exe)
- **LAUNCHER.md**: 启动器使用说明

### 开发者相关
- **comfyui-canvas-launcher/**: 启动器开发目录
- **docs/launcher/**: 技术文档和修复记录
- **scripts/deprecated/**: 历史遗留文件

### 系统文件
- **launcher/**: 底层启动逻辑(由 GUI 调用)
- **comfyui-gateway/**: 后端网关
- **infinite-canvas/**: 画布界面

---

## 清理说明

已执行的清理操作:

1. ✅ 移动 `start-local.bat` → `scripts/deprecated/`
2. ✅ 创建新的 `start.bat`(调用 GUI 启动器)
3. ✅ 整理启动器文档 → `docs/launcher/`
4. ✅ 创建 `LAUNCHER.md` 主文档
5. ✅ 更新 `README.md` 添加启动器说明

根目录现在只保留:
- 1 个可执行文件(comfyui-canvas-launcher.exe)
- 1 个启动脚本(start.bat)
- 核心文档

其他文件按功能分类到对应目录。
