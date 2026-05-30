/**
 * 连连看游戏 - Electron预加载脚本
 * 
 * 功能：
 * - 提供安全的IPC通信接口
 * - 暴露必要的API给渲染进程
 * - 处理菜单事件
 * 
 * @author 连连逻辑师
 * @version 1.0.1
 */

const { contextBridge, ipcRenderer } = require('electron');

// 存储事件监听器引用，用于清理
const menuListeners = {
    'menu-new-game': null,
    'menu-restart': null,
    'menu-hint': null,
    'menu-shuffle': null,
    'menu-pause': null
};

// 暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
    // 窗口控制
    minimizeWindow: () => ipcRenderer.send('window-minimize'),
    maximizeWindow: () => ipcRenderer.send('window-maximize'),
    closeWindow: () => ipcRenderer.send('window-close'),
    hideWindow: () => ipcRenderer.send('window-hide'),
    
    // 外部链接
    openExternal: (url) => ipcRenderer.send('open-external', url),
    
    // 应用信息
    getVersion: () => ipcRenderer.invoke('get-version'),
    getPath: (name) => ipcRenderer.invoke('get-path', name),
    
    // 菜单事件监听
    onMenuNewGame: (callback) => {
        if (menuListeners['menu-new-game']) {
            ipcRenderer.removeListener('menu-new-game', menuListeners['menu-new-game']);
        }
        menuListeners['menu-new-game'] = callback;
        ipcRenderer.on('menu-new-game', callback);
    },
    onMenuRestart: (callback) => {
        if (menuListeners['menu-restart']) {
            ipcRenderer.removeListener('menu-restart', menuListeners['menu-restart']);
        }
        menuListeners['menu-restart'] = callback;
        ipcRenderer.on('menu-restart', callback);
    },
    onMenuHint: (callback) => {
        if (menuListeners['menu-hint']) {
            ipcRenderer.removeListener('menu-hint', menuListeners['menu-hint']);
        }
        menuListeners['menu-hint'] = callback;
        ipcRenderer.on('menu-hint', callback);
    },
    onMenuShuffle: (callback) => {
        if (menuListeners['menu-shuffle']) {
            ipcRenderer.removeListener('menu-shuffle', menuListeners['menu-shuffle']);
        }
        menuListeners['menu-shuffle'] = callback;
        ipcRenderer.on('menu-shuffle', callback);
    },
    onMenuPause: (callback) => {
        if (menuListeners['menu-pause']) {
            ipcRenderer.removeListener('menu-pause', menuListeners['menu-pause']);
        }
        menuListeners['menu-pause'] = callback;
        ipcRenderer.on('menu-pause', callback);
    },
    
    // 移除菜单事件监听
    removeAllListeners: (channel) => {
        if (menuListeners[channel]) {
            ipcRenderer.removeListener(channel, menuListeners[channel]);
            menuListeners[channel] = null;
        }
    }
});

// 当DOM加载完成时，设置菜单事件监听
window.addEventListener('DOMContentLoaded', () => {
    // 监听菜单事件并转发给游戏UI
    ipcRenderer.on('menu-new-game', () => {
        if (window.gameUI) {
            // 返回主菜单
            window.gameUI.backToMenu();
        }
    });
    
    ipcRenderer.on('menu-restart', () => {
        if (window.gameUI) {
            window.gameUI.restartGame();
        }
    });
    
    ipcRenderer.on('menu-hint', () => {
        if (window.gameUI) {
            window.gameUI.showHint();
        }
    });
    
    ipcRenderer.on('menu-shuffle', () => {
        if (window.gameUI) {
            window.gameUI.shuffleBoard();
        }
    });
    
    ipcRenderer.on('menu-pause', () => {
        if (window.gameUI) {
            if (window.gameUI.game && window.gameUI.game.gameState === 'playing') {
                window.gameUI.pauseGame();
            } else if (window.gameUI.game && window.gameUI.game.gameState === 'paused') {
                window.gameUI.resumeGame();
            }
        }
    });
});

// 添加桌面应用特性标记
contextBridge.exposeInMainWorld('isDesktopApp', true);
