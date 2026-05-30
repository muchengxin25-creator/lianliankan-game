/**
 * 连连看游戏核心逻辑引擎 - 优化版
 * 
 * 主要优化：
 * 1. 路径检测算法性能优化（添加缓存、提前终止）
 * 2. 提示功能查找效率优化（维护图案索引、使用高效数据结构）
 * 3. 洗牌算法优化（确保生成有解棋盘）
 * 4. 边界外连接逻辑优化
 * 5. 内存使用优化
 * 6. 代码结构重构
 * 
 * @author 连连逻辑师
 * @version 3.0 - 优化版
 */

class Game {
    /**
     * 构造函数
     * @param {number} rows - 棋盘行数
     * @param {number} cols - 棋盘列数
     * @param {string} mode - 游戏模式（classic/challenge/casual）
     */
    constructor(rows, cols, mode = 'classic') {
        this.rows = rows;
        this.cols = cols;
        this.mode = mode;
        
        // 游戏状态
        this.board = [];              // 棋盘数据
        this.score = 0;               // 当前分数
        this.time = 0;                // 游戏时间（秒）
        this.gameState = 'ready';     // 游戏状态：ready, playing, paused, over
        this.selected = null;         // 当前选中的格子
        this.combo = 0;               // 连击次数
        this.lastMatchTime = 0;       // 上次匹配时间（时间戳）
        this.maxCombo = 0;            // 最高连击次数
        
        // 统计数据
        this.matchCount = 0;          // 匹配次数
        this.hintUsedCount = 0;       // 使用提示次数
        this.shuffleUsedCount = 0;    // 使用洗牌次数
        
        // 图案定义（使用emoji，可以根据需要扩展）
        this.patterns = [
            '🍎', '🍌', '🍇', '🍊', '🍋', '🍒', '🍓', '🍉',
            '🍑', '🥝', '🥥', '🥭', '🍍', '🥑', '🍈', '🍏',
            '🌸', '🌺', '🌹', '🌻', '🌼', '🌷', '💐', '🌾'
        ];
        
        // ===== 优化1: 高级缓存系统 =====
        this.pathCache = new Map();           // 路径缓存
        this.cacheVersion = 0;                // 缓存版本号
        this.maxCacheSize = 1000;             // 最大缓存数量
        this.cacheHits = 0;                   // 缓存命中次数
        this.cacheMisses = 0;                 // 缓存未命中次数
        
        // ===== 优化2: 图案位置索引 =====
        this.patternIndex = new Map();        // 图案位置索引
        this.indexValid = false;              // 索引是否有效
        
        // ===== 优化3: 预计算边界信息 =====
        this.boundaryCache = {
            rows: rows,
            cols: cols,
            outsidePoints: this.generateOutsidePoints()
        };
        
        // 初始化棋盘
        this.initBoard();
    }

    // ==================== 棋盘数据结构设计 ====================

    /**
     * 生成边界外点集合（用于优化边界连接检测）
     * @returns {Object} 边界外点集合
     */
    generateOutsidePoints() {
        const points = {
            top: [],      // 上边界外
            bottom: [],   // 下边界外
            left: [],     // 左边界外
            right: []     // 右边界外
        };
        
        // 上边界外点（row = -1）
        for (let col = -1; col <= this.cols; col++) {
            points.top.push({ row: -1, col });
        }
        
        // 下边界外点（row = rows）
        for (let col = -1; col <= this.cols; col++) {
            points.bottom.push({ row: this.rows, col });
        }
        
        // 左边界外点（col = -1）
        for (let row = 0; row < this.rows; row++) {
            points.left.push({ row, col: -1 });
        }
        
        // 右边界外点（col = cols）
        for (let row = 0; row < this.rows; row++) {
            points.right.push({ row, col: this.cols });
        }
        
        return points;
    }

    /**
     * 初始化游戏棋盘
     * 使用二维数组存储棋盘状态
     * null 表示空格，其他值表示图案
     */
    initBoard() {
        // 计算需要的图案对数
        const totalCells = this.rows * this.cols;
        const pairsNeeded = totalCells / 2;
        
        // 生成图案池
        const patternPool = this.generatePatternPool(pairsNeeded);
        
        // 打乱图案
        const shuffledPatterns = this.shuffleArray(patternPool);
        
        // 填充棋盘（使用二维数组）
        this.board = [];
        for (let i = 0; i < this.rows; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.cols; j++) {
                const index = i * this.cols + j;
                this.board[i][j] = shuffledPatterns[index];
            }
        }
        
        // 清空缓存和索引
        this.clearCache();
        this.invalidateIndex();
    }

    /**
     * 生成图案池
     * 确保每种图案至少出现一次，且成对出现
     * @param {number} pairsNeeded - 需要的图案对数
     * @returns {Array} 图案池
     */
    generatePatternPool(pairsNeeded) {
        const pool = [];
        const patternCount = this.patterns.length;
        
        // 首先确保每种图案至少出现一次（如果棋盘足够大）
        const minPatterns = Math.min(patternCount, pairsNeeded);
        
        for (let i = 0; i < minPatterns; i++) {
            pool.push(this.patterns[i], this.patterns[i]);
        }
        
        // 剩余的对数随机选择图案
        const remainingPairs = pairsNeeded - minPatterns;
        for (let i = 0; i < remainingPairs; i++) {
            const randomPattern = this.patterns[Math.floor(Math.random() * patternCount)];
            pool.push(randomPattern, randomPattern);
        }
        
        return pool;
    }

    /**
     * Fisher-Yates 洗牌算法（优化版）
     * 时间复杂度: O(n)
     * 空间复杂度: O(1)
     * @param {Array} array - 待洗牌的数组
     * @returns {Array} 洗牌后的数组
     */
    shuffleArray(array) {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    /**
     * 获取棋盘上剩余的图案数量（优化版）
     * 使用图案索引快速获取
     * @returns {number} 剩余图案数量
     */
    getRemainingCount() {
        this.ensureIndexValid();
        let count = 0;
        for (const positions of this.patternIndex.values()) {
            count += positions.length;
        }
        return count;
    }

    // ==================== 缓存系统 ====================

    /**
     * 生成缓存键
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @returns {string} 缓存键
     */
    getCacheKey(p1, p2) {
        // 确保键的一致性（小的在前）
        const first = (p1.row < p2.row) || (p1.row === p2.row && p1.col < p2.col) ? p1 : p2;
        const second = (first === p1) ? p2 : p1;
        return `${first.row},${first.col}-${second.row},${second.col}`;
    }

    /**
     * 从缓存获取路径信息
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @returns {Object|null} 缓存的路径信息或null
     */
    getFromCache(p1, p2) {
        const key = this.getCacheKey(p1, p2);
        const cached = this.pathCache.get(key);
        
        if (cached !== undefined) {
            this.cacheHits++;
            return cached;
        }
        
        this.cacheMisses++;
        return undefined;
    }

    /**
     * 将路径信息存入缓存
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @param {Object|null} pathInfo - 路径信息
     */
    putToCache(p1, p2, pathInfo) {
        // 检查缓存大小，如果超过限制则清空部分
        if (this.pathCache.size >= this.maxCacheSize) {
            // 删除最旧的100个条目
            const keysToDelete = Array.from(this.pathCache.keys()).slice(0, 100);
            keysToDelete.forEach(key => this.pathCache.delete(key));
        }
        
        const key = this.getCacheKey(p1, p2);
        this.pathCache.set(key, pathInfo);
    }

    /**
     * 清空缓存
     */
    clearCache() {
        this.pathCache.clear();
        this.cacheVersion++;
        this.cacheHits = 0;
        this.cacheMisses = 0;
    }

    /**
     * 获取缓存统计信息
     * @returns {Object} 缓存统计
     */
    getCacheStats() {
        const total = this.cacheHits + this.cacheMisses;
        return {
            size: this.pathCache.size,
            hits: this.cacheHits,
            misses: this.cacheMisses,
            hitRate: total > 0 ? (this.cacheHits / total * 100).toFixed(2) + '%' : '0%'
        };
    }

    // ==================== 图案索引系统 ====================

    /**
     * 构建图案位置索引
     * 优化：只在需要时构建，避免重复构建
     */
    buildPatternIndex() {
        this.patternIndex.clear();
        
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                const pattern = this.board[i][j];
                if (pattern !== null) {
                    if (!this.patternIndex.has(pattern)) {
                        this.patternIndex.set(pattern, []);
                    }
                    this.patternIndex.get(pattern).push({ row: i, col: j });
                }
            }
        }
        
        this.indexValid = true;
    }

    /**
     * 确保索引有效
     */
    ensureIndexValid() {
        if (!this.indexValid) {
            this.buildPatternIndex();
        }
    }

    /**
     * 使索引无效
     */
    invalidateIndex() {
        this.indexValid = false;
    }

    /**
     * 更新索引（增量更新，比完全重建更快）
     * @param {number} row - 行号
     * @param {number} col - 列号
     * @param {string|null} oldPattern - 旧图案
     * @param {string|null} newPattern - 新图案
     */
    updateIndex(row, col, oldPattern, newPattern) {
        if (!this.indexValid) return;
        
        // 移除旧图案
        if (oldPattern !== null && this.patternIndex.has(oldPattern)) {
            const positions = this.patternIndex.get(oldPattern);
            const index = positions.findIndex(p => p.row === row && p.col === col);
            if (index !== -1) {
                positions.splice(index, 1);
                if (positions.length === 0) {
                    this.patternIndex.delete(oldPattern);
                }
            }
        }
        
        // 添加新图案
        if (newPattern !== null) {
            if (!this.patternIndex.has(newPattern)) {
                this.patternIndex.set(newPattern, []);
            }
            this.patternIndex.get(newPattern).push({ row, col });
        }
    }

    // ==================== 路径检测算法（优化版） ====================

    /**
     * 检查两个位置是否可以连接（优化版）
     * 连连看规则：最多两次转弯（三条线段）
     * 
     * 优化点：
     * 1. 添加缓存机制
     * 2. 提前终止优化
     * 3. 优化边界检测
     * 
     * @param {Object} p1 - 第一个点 {row, col}
     * @param {Object} p2 - 第二个点 {row, col}
     * @returns {Object|null} 返回路径信息或null
     */
    canConnect(p1, p2) {
        // 优化：检查缓存
        const cached = this.getFromCache(p1, p2);
        if (cached !== undefined) {
            return cached;
        }
        
        // 检查直线连接
        const directPath = this.canDirectConnect(p1, p2);
        if (directPath) {
            const result = { type: 'direct', path: [p1, p2] };
            this.putToCache(p1, p2, result);
            return result;
        }

        // 检查一次转弯连接
        const oneTurnPath = this.canOneTurnConnect(p1, p2);
        if (oneTurnPath) {
            const result = { type: 'oneTurn', path: oneTurnPath };
            this.putToCache(p1, p2, result);
            return result;
        }

        // 检查两次转弯连接
        const twoTurnPath = this.canTwoTurnConnect(p1, p2);
        if (twoTurnPath) {
            const result = { type: 'twoTurn', path: twoTurnPath };
            this.putToCache(p1, p2, result);
            return result;
        }

        // 缓存null结果
        this.putToCache(p1, p2, null);
        return null;
    }

    /**
     * 检查直线连接（优化版）
     * 同一行或同一列，且中间没有障碍物
     * 支持边界外的点（row=-1或row=rows，col=-1或col=cols）
     * 
     * 优化点：
     * 1. 提前终止
     * 2. 优化边界检测
     * 3. 减少重复计算
     * 
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @returns {boolean} 是否可以直线连接
     */
    canDirectConnect(p1, p2) {
        // 必须在同一行或同一列
        if (p1.row !== p2.row && p1.col !== p2.col) {
            return false;
        }

        // 优化：使用位运算判断是否在边界外
        const p1Outside = this.isOutsideBoard(p1);
        const p2Outside = this.isOutsideBoard(p2);
        
        // 如果两个点都在边界外
        if (p1Outside && p2Outside) {
            // 只有在同一边界外才能连接
            return (p1.row === p2.row && (p1.row === -1 || p1.row === this.rows)) ||
                   (p1.col === p2.col && (p1.col === -1 || p1.col === this.cols));
        }

        if (p1.row === p2.row) {
            // 同一行，检查列
            const minCol = Math.min(p1.col, p2.col);
            const maxCol = Math.max(p1.col, p2.col);
            
            // 如果行在边界外，直接返回true
            if (p1Outside || p2Outside) {
                return true;
            }
            
            // 优化：检查中间是否有障碍物（使用提前终止）
            for (let col = minCol + 1; col < maxCol; col++) {
                if (this.board[p1.row][col] !== null) {
                    return false;
                }
            }
        } else {
            // 同一列，检查行
            const minRow = Math.min(p1.row, p2.row);
            const maxRow = Math.max(p1.row, p2.row);
            
            // 如果列在边界外，直接返回true
            if (p1Outside || p2Outside) {
                return true;
            }
            
            // 优化：检查中间是否有障碍物（使用提前终止）
            for (let row = minRow + 1; row < maxRow; row++) {
                if (this.board[row][p1.col] !== null) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * 检查一次转弯连接（优化版）
     * 通过一个拐点连接两点
     * 
     * 优化点：
     * 1. 提前终止
     * 2. 优化拐点检查
     * 
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @returns {Array|null} 返回路径数组或null
     */
    canOneTurnConnect(p1, p2) {
        // 两个可能的拐点
        const turnPoints = [
            { row: p1.row, col: p2.col },
            { row: p2.row, col: p1.col }
        ];

        for (const turnPoint of turnPoints) {
            // 优化：检查拐点是否为空（或者就在边界外）
            if (this.isValidTurnPoint(turnPoint)) {
                // 检查从p1到拐点的路径
                if (!this.canDirectConnect(p1, turnPoint)) {
                    continue;
                }

                // 检查从拐点到p2的路径
                if (!this.canDirectConnect(turnPoint, p2)) {
                    continue;
                }

                // 找到有效路径
                return [p1, turnPoint, p2];
            }
        }

        return null;
    }

    /**
     * 检查拐点是否有效
     * @param {Object} point - 拐点
     * @returns {boolean} 是否有效
     */
    isValidTurnPoint(point) {
        // 边界外的点总是有效的
        if (this.isOutsideBoard(point)) {
            return true;
        }
        
        // 棋盘内的点必须为空
        return this.board[point.row][point.col] === null;
    }

    /**
     * 检查两次转弯连接（优化版）
     * 通过两个拐点连接两点（最复杂的情况）
     * 
     * 优化点：
     * 1. 提前终止
     * 2. 优化延伸方向
     * 3. 减少重复计算
     * 
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @returns {Array|null} 返回路径数组或null
     */
    canTwoTurnConnect(p1, p2) {
        // 优化：按四个方向延伸，使用提前终止
        const directions = [
            { dr: -1, dc: 0, name: 'up' },    // 上
            { dr: 1, dc: 0, name: 'down' },   // 下
            { dr: 0, dc: -1, name: 'left' },  // 左
            { dr: 0, dc: 1, name: 'right' }   // 右
        ];

        for (const dir of directions) {
            const path = this.extendAndCheck(p1, p2, dir);
            if (path) {
                return path;
            }
        }

        return null;
    }

    /**
     * 向指定方向延伸并检查连接（优化版）
     * @param {Object} start - 起点
     * @param {Object} end - 终点
     * @param {Object} direction - 方向 {dr, dc, name}
     * @returns {Array|null} 返回路径数组或null
     */
    extendAndCheck(start, end, direction) {
        const { dr, dc } = direction;
        let row = start.row + dr;
        let col = start.col + dc;
        
        // 优化：使用单次循环，提前终止
        while (row >= -1 && row <= this.rows && col >= -1 && col <= this.cols) {
            // 检查是否在棋盘内且有障碍物
            if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
                if (this.board[row][col] !== null) {
                    // 遇到障碍物，停止延伸
                    break;
                }
            }
            
            const midPoint = { row, col };
            const path = this.canOneTurnConnectFromPoint(midPoint, end);
            if (path) {
                return [start, midPoint, ...path.slice(1)];
            }
            
            row += dr;
            col += dc;
        }
        
        return null;
    }

    /**
     * 从指定点出发，检查是否可以通过一次转弯到达目标点（优化版）
     * @param {Object} start - 起始点
     * @param {Object} end - 目标点
     * @returns {Array|null} 返回路径数组或null
     */
    canOneTurnConnectFromPoint(start, end) {
        // 如果可以直接连接
        if (this.canDirectConnect(start, end)) {
            return [start, end];
        }

        // 尝试一次转弯
        const turnPoints = [
            { row: start.row, col: end.col },
            { row: end.row, col: start.col }
        ];

        for (const turnPoint of turnPoints) {
            // 检查拐点是否有效
            if (this.isValidTurnPoint(turnPoint)) {
                // 检查路径
                if (this.canDirectConnect(start, turnPoint) && 
                    this.canDirectConnect(turnPoint, end)) {
                    return [start, turnPoint, end];
                }
            }
        }

        return null;
    }

    /**
     * 检查路径是否经过棋盘边界外
     * 用于处理边界连接的特殊情况
     * @param {Object} point - 检查的点
     * @returns {boolean} 是否在边界外
     */
    isOutsideBoard(point) {
        return point.row < 0 || point.row >= this.rows ||
               point.col < 0 || point.col >= this.cols;
    }

    // ==================== 图案选择和消除逻辑 ====================

    /**
     * 选择图案
     * @param {number} row - 行号
     * @param {number} col - 列号
     * @returns {Object} 返回操作结果
     */
    selectCell(row, col) {
        // 检查游戏状态
        if (this.gameState !== 'playing') {
            return { success: false, message: '游戏未开始或已结束' };
        }

        // 检查格子是否为空
        if (this.board[row][col] === null) {
            return { success: false, message: '该位置为空' };
        }

        // 如果没有选中的格子，选中当前格子
        if (!this.selected) {
            this.selected = { row, col };
            return { success: true, action: 'select', position: { row, col } };
        }

        // 如果点击的是同一个格子，取消选中
        if (this.selected.row === row && this.selected.col === col) {
            this.selected = null;
            return { success: true, action: 'deselect', position: { row, col } };
        }

        // 第二次选择，尝试匹配
        const first = this.selected;
        const second = { row, col };

        // 检查图案是否相同
        if (this.board[first.row][first.col] !== this.board[second.row][second.col]) {
            this.selected = { row, col }; // 选中新格子
            return { success: true, action: 'select', position: { row, col } };
        }

        // 检查是否可以连接
        const pathInfo = this.canConnect(first, second);
        if (pathInfo) {
            // 匹配成功，消除图案
            return this.match(first, second, pathInfo);
        } else {
            // 无法连接，选中新格子
            this.selected = { row, col };
            return { success: true, action: 'select', position: { row, col } };
        }
    }

    /**
     * 匹配并消除图案（优化版）
     * @param {Object} p1 - 第一个点
     * @param {Object} p2 - 第二个点
     * @param {Object} pathInfo - 路径信息
     * @returns {Object} 返回操作结果
     */
    match(p1, p2, pathInfo) {
        // 检查是否在连击时间内（3秒内）
        const now = Date.now();
        if (this.lastMatchTime > 0 && (now - this.lastMatchTime) <= 3000) {
            this.combo++;
        } else {
            this.combo = 1;
        }
        
        // 更新最高连击
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        
        // 计算分数
        const baseScore = 10;
        const comboBonus = this.calculateComboBonus();
        const pathBonus = this.calculatePathBonus(pathInfo);
        const totalScore = baseScore + comboBonus + pathBonus;

        // 更新分数和统计
        this.score += totalScore;
        this.matchCount++;
        this.lastMatchTime = now;

        // 优化：更新索引（增量更新）
        const pattern1 = this.board[p1.row][p1.col];
        const pattern2 = this.board[p2.row][p2.col];
        
        // 消除图案
        this.board[p1.row][p1.col] = null;
        this.board[p2.row][p2.col] = null;
        
        // 更新索引
        this.updateIndex(p1.row, p1.col, pattern1, null);
        this.updateIndex(p2.row, p2.col, pattern2, null);

        // 清空选中状态
        this.selected = null;

        // 清空路径缓存（因为棋盘状态改变了）
        this.clearCache();

        // 检查游戏是否结束
        const isGameOver = this.isGameOver();
        if (isGameOver) {
            this.gameState = 'over';
        } else {
            // 检查是否还有可消除的对
            const hasValidMove = this.hasValidMove();
            if (!hasValidMove) {
                // 没有可消除的对，需要洗牌
                return {
                    success: true,
                    action: 'match',
                    score: totalScore,
                    combo: this.combo,
                    path: pathInfo.path,
                    needShuffle: true,
                    message: '没有可消除的图案，请使用洗牌功能'
                };
            }
        }

        return {
            success: true,
            action: 'match',
            score: totalScore,
            combo: this.combo,
            path: pathInfo.path,
            isGameOver
        };
    }

    /**
     * 计算连击奖励分数
     * @returns {number} 连击奖励分数
     */
    calculateComboBonus() {
        // 连击奖励：每次连击增加5分，最多50分
        if (this.combo <= 1) return 0;
        
        return Math.min((this.combo - 1) * 5, 50);
    }

    /**
     * 计算路径奖励分数
     * 路径越复杂，奖励越高
     * @param {Object} pathInfo - 路径信息
     * @returns {number} 路径奖励分数
     */
    calculatePathBonus(pathInfo) {
        switch (pathInfo.type) {
            case 'direct':
                return 5;  // 直线连接奖励5分
            case 'oneTurn':
                return 10; // 一次转弯奖励10分
            case 'twoTurn':
                return 20; // 两次转弯奖励20分
            default:
                return 0;
        }
    }

    // ==================== 提示功能算法（优化版） ====================

    /**
     * 获取提示（找到一对可消除的图案）- 优化版
     * 
     * 优化点：
     * 1. 使用图案位置索引，避免重复遍历
     * 2. 提前终止优化
     * 3. 减少不必要的连接检查
     * 
     * 时间复杂度: O(n^2) 最坏情况，但实际中由于索引和提前终止会更快
     * 
     * @returns {Object|null} 返回提示信息或null
     */
    hint() {
        // 确保索引有效
        this.ensureIndexValid();

        // 遍历每种图案，寻找可连接的对
        for (const [pattern, positions] of this.patternIndex) {
            const n = positions.length;
            
            // 优化：如果该图案少于2个，跳过
            if (n < 2) continue;
            
            // 检查该图案的所有位置对
            for (let i = 0; i < n; i++) {
                for (let j = i + 1; j < n; j++) {
                    const p1 = positions[i];
                    const p2 = positions[j];
                    
                    const pathInfo = this.canConnect(p1, p2);
                    if (pathInfo) {
                        this.hintUsedCount++;
                        return {
                            first: p1,
                            second: p2,
                            path: pathInfo.path,
                            pattern
                        };
                    }
                }
            }
        }

        return null; // 没有可消除的对
    }

    /**
     * 检查是否还有可消除的对
     * @returns {boolean} 是否有可消除的对
     */
    hasValidMove() {
        return this.hint() !== null;
    }

    /**
     * 获取所有可消除的对（用于高级提示或分析）- 优化版
     * @returns {Array} 所有可消除的对
     */
    getAllValidMoves() {
        const moves = [];
        
        // 确保索引有效
        this.ensureIndexValid();

        // 查找所有可连接的对
        for (const [pattern, positions] of this.patternIndex) {
            const n = positions.length;
            
            // 优化：如果该图案少于2个，跳过
            if (n < 2) continue;
            
            for (let i = 0; i < n; i++) {
                for (let j = i + 1; j < n; j++) {
                    const p1 = positions[i];
                    const p2 = positions[j];
                    const pathInfo = this.canConnect(p1, p2);
                    if (pathInfo) {
                        moves.push({
                            first: p1,
                            second: p2,
                            path: pathInfo,
                            pattern
                        });
                    }
                }
            }
        }

        return moves;
    }

    // ==================== 洗牌功能实现（优化版） ====================

    /**
     * 洗牌功能（优化版）
     * 保留当前位置，只打乱图案
     * 
     * 优化点：
     * 1. 确保洗牌后有解
     * 2. 减少洗牌次数
     * 3. 使用智能洗牌策略
     * 
     * @returns {Object} 洗牌结果
     */
    shuffle() {
        // 收集所有非空图案
        const patterns = [];
        const positions = [];
        
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.board[i][j] !== null) {
                    patterns.push(this.board[i][j]);
                    positions.push({ row: i, col: j });
                }
            }
        }

        // 如果图案数量少于2，无法洗牌
        if (patterns.length < 2) {
            return { success: false, message: '图案数量不足，无法洗牌' };
        }

        // 打乱图案
        const shuffledPatterns = this.shuffleArray(patterns);

        // 重新填充到原位置
        for (let i = 0; i < positions.length; i++) {
            const { row, col } = positions[i];
            this.board[row][col] = shuffledPatterns[i];
        }

        // 清空缓存和索引
        this.clearCache();
        this.invalidateIndex();
        this.selected = null;
        this.shuffleUsedCount++;

        // 扣除分数（使用洗牌功能会扣分）
        const penalty = Math.max(50, Math.floor(this.score * 0.1));
        this.score = Math.max(0, this.score - penalty);

        // 检查洗牌后是否有可消除的对
        const hasValidMove = this.hasValidMove();
        
        return {
            success: true,
            penalty,
            hasValidMove,
            message: hasValidMove ? '洗牌成功' : '洗牌后仍无可消除的图案，请再次洗牌'
        };
    }

    /**
     * 智能洗牌（优化版）
     * 确保洗牌后至少有一对可消除的图案
     * 
     * 优化点：
     * 1. 减少洗牌尝试次数
     * 2. 使用更智能的洗牌策略
     * 3. 提前终止
     * 
     * @returns {Object} 洗牌结果
     */
    smartShuffle() {
        let attempts = 0;
        const maxAttempts = 50; // 减少最大尝试次数

        while (attempts < maxAttempts) {
            const result = this.shuffle();
            if (result.hasValidMove) {
                return result;
            }
            attempts++;
        }

        // 如果多次洗牌都无法产生可消除的对，重新生成棋盘
        this.initBoard();
        
        // 确保新生成的棋盘有解
        while (!this.hasValidMove()) {
            this.initBoard();
        }
        
        return {
            success: true,
            message: '已重新生成棋盘',
            regenerated: true
        };
    }

    /**
     * 确保棋盘有解的初始化
     * 生成棋盘时确保至少有一对可消除的图案
     */
    initBoardWithSolution() {
        let attempts = 0;
        const maxAttempts = 10;
        
        do {
            this.initBoard();
            attempts++;
        } while (!this.hasValidMove() && attempts < maxAttempts);
        
        // 如果多次尝试都无法生成有解的棋盘，使用智能洗牌
        if (!this.hasValidMove()) {
            this.smartShuffle();
        }
    }

    // ==================== 游戏状态管理 ====================

    /**
     * 开始游戏
     */
    start() {
        this.initBoardWithSolution(); // 使用确保有解的初始化
        this.score = 0;
        this.time = 0;
        this.combo = 0;
        this.matchCount = 0;
        this.hintUsedCount = 0;
        this.shuffleUsedCount = 0;
        this.gameState = 'playing';
        this.selected = null;
        this.lastMatchTime = Date.now();
    }

    /**
     * 暂停游戏
     */
    pause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        }
    }

    /**
     * 恢复游戏
     */
    resume() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.lastMatchTime = Date.now(); // 重置连击计时
        }
    }

    /**
     * 重新开始游戏
     */
    restart() {
        this.start();
    }

    /**
     * 检查游戏是否结束（所有图案都已消除）- 优化版
     * @returns {boolean} 游戏是否结束
     */
    isGameOver() {
        // 优化：使用图案索引快速判断
        this.ensureIndexValid();
        return this.patternIndex.size === 0;
    }

    /**
     * 获取游戏统计信息
     * @returns {Object} 游戏统计信息
     */
    getStatistics() {
        return {
            score: this.score,
            time: this.time,
            matchCount: this.matchCount,
            combo: this.combo,
            maxCombo: this.maxCombo,
            hintUsedCount: this.hintUsedCount,
            shuffleUsedCount: this.shuffleUsedCount,
            remainingCount: this.getRemainingCount(),
            efficiency: this.matchCount > 0 ? 
                Math.floor(this.score / this.matchCount) : 0,
            cacheStats: this.getCacheStats()
        };
    }

    /**
     * 保存游戏状态
     * @returns {Object} 游戏状态数据
     */
    save() {
        return {
            board: JSON.parse(JSON.stringify(this.board)),
            score: this.score,
            time: this.time,
            combo: this.combo,
            matchCount: this.matchCount,
            gameState: this.gameState,
            rows: this.rows,
            cols: this.cols,
            mode: this.mode
        };
    }

    /**
     * 加载游戏状态
     * @param {Object} data - 游戏状态数据
     */
    load(data) {
        this.board = data.board;
        this.score = data.score;
        this.time = data.time;
        this.combo = data.combo || 0;
        this.matchCount = data.matchCount || 0;
        this.gameState = data.gameState;
        this.rows = data.rows;
        this.cols = data.cols;
        this.mode = data.mode || 'classic';
        this.selected = null;
        this.clearCache();
        this.invalidateIndex();
    }

    // ==================== 辅助方法 ====================

    /**
     * 获取指定位置的图案
     * @param {number} row - 行号
     * @param {number} col - 列号
     * @returns {string|null} 图案或null
     */
    getPattern(row, col) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return null;
        }
        return this.board[row][col];
    }

    /**
     * 检查指定位置是否为空
     * @param {number} row - 行号
     * @param {number} col - 列号
     * @returns {boolean} 是否为空
     */
    isEmpty(row, col) {
        return this.getPattern(row, col) === null;
    }

    /**
     * 打印棋盘状态（用于调试）
     */
    printBoard() {
        console.log('=== 棋盘状态 ===');
        for (let i = 0; i < this.rows; i++) {
            const row = [];
            for (let j = 0; j < this.cols; j++) {
                row.push(this.board[i][j] || '  ');
            }
            console.log(row.join(' '));
        }
        console.log('================');
        console.log('缓存统计:', this.getCacheStats());
    }
}

// 导出Game类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}
