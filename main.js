/**
 * 连连看游戏 - Electron主进程
 * 
 * 功能：
 * - 创建和管理浏览器窗口
 * - 处理窗口生命周期事件
 * - 管理应用菜单
 * - 窗口状态持久化
 * - 系统托盘支持
 * 
 * @author 连连逻辑师
 * @version 1.0.0
 */

const { app, BrowserWindow, Menu, Tray, ipcMain, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

// 保持对窗口对象的全局引用，避免被垃圾回收
let mainWindow = null;
let tray = null;

// 窗口状态文件路径
const windowStatePath = path.join(app.getPath('userData'), 'window-state.json');

/**
 * 加载窗口状态
 * @returns {Object} 窗口状态
 */
function loadWindowState() {
    try {
        if (fs.existsSync(windowStatePath)) {
            const data = fs.readFileSync(windowStatePath, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('加载窗口状态失败:', error);
    }
    
    // 默认状态
    return {
        width: 1000,
        height: 750,
        x: undefined,
        y: undefined,
        isMaximized: false
    };
}

/**
 * 保存窗口状态
 */
function saveWindowState() {
    if (!mainWindow) return;
    
    try {
        const state = {
            width: mainWindow.getBounds().width,
            height: mainWindow.getBounds().height,
            x: mainWindow.getBounds().x,
            y: mainWindow.getBounds().y,
            isMaximized: mainWindow.isMaximized()
        };
        
        fs.writeFileSync(windowStatePath, JSON.stringify(state), 'utf8');
    } catch (error) {
        console.error('保存窗口状态失败:', error);
    }
}

/**
 * 创建主窗口
 */
function createWindow() {
    // 加载保存的窗口状态
    const windowState = loadWindowState();
    
    // 确定图标路径
    let iconPath = null;
    const possibleIconPaths = [
        path.join(__dirname, 'assets', 'icon.ico'),  // Windows优先
        path.join(__dirname, 'assets', 'icon.png'),  // PNG格式
        path.join(__dirname, 'assets', 'icon.svg')   // SVG格式
    ];
    
    for (const testPath of possibleIconPaths) {
        if (fs.existsSync(testPath)) {
            iconPath = testPath;
            break;
        }
    }
    
    // 创建浏览器窗口配置
    const windowConfig = {
        width: windowState.width,
        height: windowState.height,
        x: windowState.x,
        y: windowState.y,
        minWidth: 800,
        minHeight: 600,
        title: '连连看',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            sandbox: false
        },
        // 窗口样式
        frame: true,
        transparent: false,
        resizable: true,
        fullscreenable: true,
        // 禁用默认菜单
        autoHideMenuBar: true,
        // 窗口背景色
        backgroundColor: '#667eea'
    };
    
    // 如果找到图标，添加到配置中
    if (iconPath) {
        windowConfig.icon = iconPath;
    }
    
    // 创建浏览器窗口
    mainWindow = new BrowserWindow(windowConfig);
    
    // 如果之前是最大化状态，恢复最大化
    if (windowState.isMaximized) {
        mainWindow.maximize();
    }
    
    // 加载应用页面
    mainWindow.loadFile('index.html');
    
    // 创建应用菜单
    createMenu();
    
    // 创建系统托盘
    createTray();
    
    // 窗口关闭事件
    mainWindow.on('close', (event) => {
        // 保存窗口状态
        saveWindowState();
    });
    
    mainWindow.on('closed', () => {
        // 解除窗口引用
        mainWindow = null;
    });
    
    // 窗口大小改变时保存状态
    mainWindow.on('resize', () => {
        saveWindowState();
    });
    
    // 窗口移动时保存状态
    mainWindow.on('move', () => {
        saveWindowState();
    });
    
    // 最大化/取消最大化时保存状态
    mainWindow.on('maximize', () => {
        saveWindowState();
    });
    
    mainWindow.on('unmaximize', () => {
        saveWindowState();
    });
}

/**
 * 创建应用菜单
 */
function createMenu() {
    const template = [
        {
            label: '游戏',
            submenu: [
                {
                    label: '新游戏',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow.webContents.send('menu-new-game');
                    }
                },
                {
                    label: '重新开始',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => {
                        mainWindow.webContents.send('menu-restart');
                    }
                },
                { type: 'separator' },
                {
                    label: '退出',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: '道具',
            submenu: [
                {
                    label: '提示',
                    accelerator: 'H',
                    click: () => {
                        mainWindow.webContents.send('menu-hint');
                    }
                },
                {
                    label: '洗牌',
                    accelerator: 'S',
                    click: () => {
                        mainWindow.webContents.send('menu-shuffle');
                    }
                },
                { type: 'separator' },
                {
                    label: '暂停/继续',
                    accelerator: 'Escape',
                    click: () => {
                        mainWindow.webContents.send('menu-pause');
                    }
                }
            ]
        },
        {
            label: '视图',
            submenu: [
                {
                    label: '全屏',
                    accelerator: 'F11',
                    click: () => {
                        mainWindow.setFullScreen(!mainWindow.isFullScreen());
                    }
                },
                {
                    label: '最大化',
                    accelerator: 'F10',
                    click: () => {
                        if (mainWindow.isMaximized()) {
                            mainWindow.unmaximize();
                        } else {
                            mainWindow.maximize();
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: '重新加载',
                    accelerator: 'CmdOrCtrl+Shift+R',
                    click: () => {
                        mainWindow.reload();
                    }
                },
                {
                    label: '开发者工具',
                    accelerator: 'F12',
                    click: () => {
                        mainWindow.webContents.toggleDevTools();
                    }
                }
            ]
        },
        {
            label: '帮助',
            submenu: [
                {
                    label: '游戏说明',
                    accelerator: 'F1',
                    click: () => {
                        showHelp();
                    }
                },
                {
                    label: '快捷键',
                    click: () => {
                        showShortcuts();
                    }
                },
                { type: 'separator' },
                {
                    label: '关于连连看',
                    click: () => {
                        showAbout();
                    }
                }
            ]
        }
    ];
    
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

/**
 * 创建系统托盘
 */
function createTray() {
    // 托盘图标路径
    const possibleIconPaths = [
        path.join(__dirname, 'assets', 'icon.ico'),  // Windows优先
        path.join(__dirname, 'assets', 'icon.png'),  // PNG格式
        path.join(__dirname, 'assets', 'icon.svg')   // SVG格式
    ];
    
    let iconPath = null;
    for (const testPath of possibleIconPaths) {
        if (fs.existsSync(testPath)) {
            iconPath = testPath;
            break;
        }
    }
    
    try {
        if (iconPath) {
            const trayIcon = nativeImage.createFromPath(iconPath);
            if (!trayIcon.isEmpty()) {
                tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));
            } else {
                console.warn('图标文件无效，使用默认图标');
                return;
            }
        } else {
            console.warn('未找到图标文件，跳过托盘创建');
            return;
        }
    } catch (error) {
        console.error('创建托盘失败:', error);
        return;
    }
    
    // 托盘菜单
    const contextMenu = Menu.buildFromTemplate([
        {
            label: '显示窗口',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            }
        },
        {
            label: '新游戏',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.webContents.send('menu-new-game');
                }
            }
        },
        { type: 'separator' },
        {
            label: '退出',
            click: () => {
                app.quit();
            }
        }
    ]);
    
    tray.setToolTip('连连看');
    tray.setContextMenu(contextMenu);
    
    // 点击托盘图标显示窗口
    tray.on('click', () => {
        if (mainWindow) {
            if (mainWindow.isVisible()) {
                mainWindow.hide();
            } else {
                mainWindow.show();
                mainWindow.focus();
            }
        }
    });
}

/**
 * 显示帮助信息
 */
function showHelp() {
    const { dialog } = require('electron');
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: '游戏说明',
        message: '连连看游戏规则',
        detail: 
`游戏目标：
消除棋盘上所有成对的相同图案。

连接规则：
1. 两个相同图案可以通过路径连接
2. 路径最多只能有两次转弯（三条线段）
3. 路径不能穿过其他图案

游戏模式：
- 经典模式：消除所有图案获胜
- 挑战模式：在限定时间内完成
- 休闲模式：无时间限制，轻松游戏

道具说明：
- 提示：显示一对可消除的图案
- 洗牌：重新打乱棋盘图案
- 炸弹：直接消除一对图案
- 冻结：暂停计时30秒

祝你游戏愉快！`,
        buttons: ['确定']
    });
}

/**
 * 显示快捷键信息
 */
function showShortcuts() {
    const { dialog } = require('electron');
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: '快捷键',
        message: '游戏快捷键列表',
        detail: 
`游戏操作：
H - 使用提示
S - 使用洗牌
R - 重新开始
ESC - 暂停/继续

窗口操作：
F11 - 全屏切换
F10 - 最大化/还原
F12 - 开发者工具
Ctrl+N - 新游戏
Ctrl+R - 重新加载
Ctrl+Q - 退出游戏
F1 - 游戏说明`,
        buttons: ['确定']
    });
}

/**
 * 显示关于信息
 */
function showAbout() {
    const { dialog } = require('electron');
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: '关于连连看',
        message: '连连看桌面版',
        detail: 
`版本: 1.0.0
作者: 连连逻辑师

技术栈:
- Electron 桌面框架
- HTML5/CSS3/JavaScript

功能特性:
- 三种游戏模式
- 三种难度级别
- 道具系统
- 连击系统
- 成就系统

感谢游玩！`,
        buttons: ['确定']
    });
}

// ==================== IPC通信 ====================

// 最小化窗口
ipcMain.on('window-minimize', () => {
    if (mainWindow) {
        mainWindow.minimize();
    }
});

// 最大化/还原窗口
ipcMain.on('window-maximize', () => {
    if (mainWindow) {
        if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
    }
});

// 关闭窗口
ipcMain.on('window-close', () => {
    if (mainWindow) {
        mainWindow.close();
    }
});

// 隐藏窗口到托盘
ipcMain.on('window-hide', () => {
    if (mainWindow) {
        mainWindow.hide();
    }
});

// 打开外部链接
ipcMain.on('open-external', (event, url) => {
    shell.openExternal(url);
});

// 获取应用版本
ipcMain.handle('get-version', () => {
    return app.getVersion();
});

// 获取应用路径
ipcMain.handle('get-path', (event, name) => {
    return app.getPath(name);
});

// ==================== 应用生命周期 ====================

// 应用准备就绪
app.whenReady().then(() => {
    createWindow();
    
    // macOS激活应用时重新创建窗口
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// 所有窗口关闭时退出应用（macOS除外）
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// 应用退出前清理
app.on('before-quit', () => {
    // 保存窗口状态
    saveWindowState();
    
    // 销毁托盘
    if (tray) {
        tray.destroy();
    }
});

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
});

// 处理未处理的Promise拒绝
process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
});
