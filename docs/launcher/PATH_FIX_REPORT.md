# 启动器路径问题修复报告

## 问题现象

启动器界面报错:
```
启动失败: 启动器脚本不存在:
"D:\\Code\\ComfyUI-Local-Infinite-Canvas\\comfyui-canvas-launcher\\src-tauri\\launcher\\start.mjs"
```

## 根因分析

Rust 代码中的路径解析逻辑错误:

**错误的逻辑** (之前):
```rust
// 开发环境: target/debug -> ../..
let root_dir = if exe_dir.ends_with("debug") || exe_dir.ends_with("release") {
    exe_dir.parent().unwrap().parent().unwrap()
} else {
    exe_dir
};
```

这会导致:
- 开发环境: `target/debug` 向上两级 → `comfyui-canvas-launcher/` ❌
- 实际需要: 向上**四级**到项目根 `ComfyUI-Local-Infinite-Canvas/`

## 修复方案

修正后的逻辑:
```rust
let root_dir = if exe_dir.ends_with("debug") || exe_dir.ends_with("release") {
    // 开发: src-tauri/target/debug/ -> 向上 4 级
    exe_dir.parent()
        .and_then(|p| p.parent())  // -> src-tauri/target/
        .and_then(|p| p.parent())  // -> src-tauri/
        .and_then(|p| p.parent())  // -> comfyui-canvas-launcher/
        .and_then(|p| p.parent())  // -> ComfyUI-Local-Infinite-Canvas/
        .ok_or("无法解析项目根目录")?
} else {
    // 发布: exe 在根目录,当前目录就是根
    exe_dir
};
```

## 路径结构对照

### 开发环境
```
ComfyUI-Local-Infinite-Canvas/          ← 项目根 (需要这里)
├── launcher/
│   └── start.mjs                       ← 目标文件
└── comfyui-canvas-launcher/
    └── src-tauri/
        └── target/
            └── debug/
                └── comfyui-canvas-launcher.exe  ← exe 位置
                                                   (需向上 4 级)
```

### 发布环境
```
ComfyUI-Local-Infinite-Canvas/          ← exe 和项目根在同一级
├── launcher/
│   └── start.mjs
└── comfyui-canvas-launcher.exe         ← exe 位置(0 级)
```

## 修复操作

1. 修改 `src-tauri/src/main.rs` 路径解析逻辑
2. 重新编译: `cargo build --release`
3. 复制到根目录: `cp src-tauri/target/release/comfyui-canvas-launcher.exe ...`

## 验证步骤

1. 确认 `launcher/start.mjs` 存在: ✅
2. 双击 `comfyui-canvas-launcher.exe`
3. 点击「启动服务」
4. 观察错误消息是否消失

## 预期行为

- ✅ 不再报「启动器脚本不存在」
- ✅ 能够正常调用 `node launcher/start.mjs`
- ✅ 状态变为「服务运行中」

---

修复完成时间: 11/29/2026, 05:38:14 PM
已重新编译并部署到根目录: comfyui-canvas-launcher.exe
