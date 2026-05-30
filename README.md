# 连连看桌面游戏

一个基于 Electron 的连连看桌面游戏，支持多种游戏模式和难度级别。

## 功能特性

### 游戏模式
- **经典模式**: 消除所有图案获胜
- **挑战模式**: 限时挑战，争分夺秒
- **休闲模式**: 无时间限制，轻松愉快

### 难度级别
- **简单**: 8x8 棋盘
- **中等**: 10x10 棋盘
- **困难**: 12x12 棋盘

### 游戏功能
- 三种游戏模式
- 三种难度级别
- 道具系统（提示、洗牌、炸弹、冻结）
- 连击系统
- 成就系统
- 路径动画显示
- 窗口状态持久化
- 系统托盘支持

## 项目结构

```
连连看/
├── main.js              # Electron主进程
├── preload.js           # 预加载脚本
├── index.html           # 主页面
├── package.json         # 项目配置
├── .gitignore          # Git忽略文件
├── assets/             # 资源文件
│   └── icon.svg        # 应用图标
├── css/                # 样式文件
│   └── style.css       # 主样式
├── js/                 # JavaScript文件
│   ├── game.js         # 游戏核心逻辑
│   ├── ui.js           # UI控制器
│   └── utils.js        # 工具函数
└── build/              # 构建配置（可选）
```

## 环境要求

- **Node.js**: >= 14.0.0
- **npm**: >= 6.0.0
- **操作系统**: Windows 7+, macOS 10.13+, Linux (Ubuntu 18.04+)

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式运行

```bash
npm start
```

或使用开发模式（带日志）：

```bash
npm run dev
```

### 3. 构建应用

#### 构建Windows版本

```bash
npm run build:win
```

构建产物位于 `dist/` 目录：
- 安装包：`连连看-1.0.0-x64.exe` (NSIS安装程序)
- 便携版：`连连看-1.0.0-x64.exe` (Portable版本)

#### 构建macOS版本

```bash
npm run build:mac
```

构建产物位于 `dist/` 目录：
- DMG镜像：`连连看-1.0.0-x64.dmg`
- ZIP压缩包：`连连看-1.0.0-x64.zip`

#### 构建Linux版本

```bash
npm run build:linux
```

构建产物位于 `dist/` 目录：
- AppImage：`连连看-1.0.0-x64.AppImage`
- DEB包：`连连看-1.0.0-x64.deb`
- RPM包：`连连看-1.0.0-x64.rpm`

#### 构建所有平台

```bash
npm run build:all
```

## 快捷键

### 游戏操作
- `H` - 使用提示
- `S` - 使用洗牌
- `R` - 重新开始
- `ESC` - 暂停/继续

### 窗口操作
- `F11` - 全屏切换
- `F10` - 最大化/还原
- `F12` - 开发者工具
- `Ctrl+N` - 新游戏
- `Ctrl+R` - 重新加载
- `Ctrl+Q` - 退出游戏
- `F1` - 游戏说明

## 游戏规则

### 连接规则
1. 两个相同图案可以通过路径连接
2. 路径最多只能有两次转弯（三条线段）
3. 路径不能穿过其他图案

### 道具说明
- **提示**: 显示一对可消除的图案
- **洗牌**: 重新打乱棋盘图案
- **炸弹**: 直接消除一对图案
- **冻结**: 暂停计时30秒

### 计分规则
- 基础分数：10分/对
- 连击奖励：每次连击增加5分，最多50分
- 路径奖励：
  - 直线连接：+5分
  - 一次转弯：+10分
  - 两次转弯：+20分

## 开发说明

### 代码结构

#### main.js - 主进程
- 创建和管理浏览器窗口
- 处理窗口生命周期事件
- 管理应用菜单
- 窗口状态持久化
- 系统托盘支持

#### preload.js - 预加载脚本
- 提供安全的IPC通信接口
- 暴露必要的API给渲染进程
- 处理菜单事件

#### js/game.js - 游戏核心逻辑
- 路径检测算法（支持缓存优化）
- 图案位置索引
- 提示功能算法
- 洗牌功能实现
- 游戏状态管理

#### js/ui.js - UI控制器
- 处理用户界面交互
- 游戏渲染
- 路径绘制
- 动画效果

### 性能优化

1. **路径检测优化**
   - 缓存机制（LRU缓存）
   - 提前终止优化
   - 边界检测优化

2. **提示功能优化**
   - 图案位置索引
   - 高效数据结构

3. **洗牌算法优化**
   - Fisher-Yates算法
   - 确保有解

### 调试

在开发模式下运行时，可以按 `F12` 打开开发者工具进行调试。

## 常见问题

### 1. Electron安装失败

如果Electron安装失败，可以尝试以下方法：

```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules
Remove-Item -Recurse -Force node_modules  # Windows PowerShell
# 或
rm -rf node_modules  # macOS/Linux

# 重新安装
npm install
```

### 2. 图标不显示

确保 `assets/` 目录下有图标文件：
- Windows: `icon.ico`
- macOS: `icon.icns`
- Linux: `icon.png`

### 3. 构建失败

检查以下几点：
- Node.js版本是否符合要求
- 是否安装了所有依赖
- 是否有足够的磁盘空间

## 更新日志

### v1.0.0 (2024-03-19)
- 初始版本发布
- 实现核心游戏功能
- 支持三种游戏模式
- 支持三种难度级别
- 实现道具系统
- 实现连击系统
- 实现成就系统
- 完成Electron桌面应用重构

## 许可证

MIT License

Copyright (c) 2024 连连逻辑师

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 联系方式

如有问题或建议，请通过以下方式联系：
- 项目地址：GitHub仓库
- 作者：连连逻辑师
