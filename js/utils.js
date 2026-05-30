// 工具函数

// 生成随机数
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 深拷贝对象
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// 格式化时间
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// 检查两个点是否相邻
function areAdjacent(p1, p2) {
    return (
        (Math.abs(p1.row - p2.row) === 1 && p1.col === p2.col) ||
        (Math.abs(p1.col - p2.col) === 1 && p1.row === p2.row)
    );
}

// 导出工具函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getRandomInt,
        deepClone,
        formatTime,
        areAdjacent
    };
}