/**
 * 连连看游戏核心逻辑测试
 * 用于验证游戏引擎的正确性
 */

// 测试类
class GameTest {
    constructor() {
        this.passed = 0;
        this.failed = 0;
        this.tests = [];
    }

    // 添加测试
    test(name, fn) {
        this.tests.push({ name, fn });
    }

    // 运行所有测试
    run() {
        console.log('=== 开始测试 ===\n');
        
        for (const { name, fn } of this.tests) {
            try {
                fn();
                this.passed++;
                console.log(`✓ ${name}`);
            } catch (error) {
                this.failed++;
                console.log(`✗ ${name}`);
                console.log(`  错误: ${error.message}`);
            }
        }

        console.log(`\n=== 测试结果 ===`);
        console.log(`通过: ${this.passed}`);
        console.log(`失败: ${this.failed}`);
        console.log(`总计: ${this.tests.length}`);
    }

    // 断言
    assert(condition, message) {
        if (!condition) {
            throw new Error(message || '断言失败');
        }
    }

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `期望 ${expected}，实际 ${actual}`);
        }
    }

    assertNotNull(value, message) {
        if (value === null || value === undefined) {
            throw new Error(message || '值不应为null');
        }
    }

    assertNull(value, message) {
        if (value !== null && value !== undefined) {
            throw new Error(message || '值应为null');
        }
    }
}

// 创建测试实例
const tester = new GameTest();

// ==================== 棋盘初始化测试 ====================

tester.test('棋盘初始化 - 正确的行列数', () => {
    const game = new Game(8, 8);
    tester.assertEqual(game.rows, 8, '行数应为8');
    tester.assertEqual(game.cols, 8, '列数应为8');
    tester.assertEqual(game.board.length, 8, '棋盘应有8行');
    tester.assertEqual(game.board[0].length, 8, '每行应有8列');
});

tester.test('棋盘初始化 - 图案成对出现', () => {
    const game = new Game(4, 4);
    const patternCount = new Map();
    
    for (let i = 0; i < game.rows; i++) {
        for (let j = 0; j < game.cols; j++) {
            const pattern = game.board[i][j];
            patternCount.set(pattern, (patternCount.get(pattern) || 0) + 1);
        }
    }
    
    for (const [pattern, count] of patternCount) {
        tester.assertEqual(count % 2, 0, `图案 ${pattern} 应成对出现`);
    }
});

tester.test('棋盘初始化 - 游戏状态为ready', () => {
    const game = new Game(8, 8);
    tester.assertEqual(game.gameState, 'ready', '初始状态应为ready');
});

// ==================== 路径检测测试 ====================

tester.test('路径检测 - 直线连接（同行）', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案
    game.board[1][0] = '🍎';
    game.board[1][3] = '🍎';
    
    const result = game.canConnect({ row: 1, col: 0 }, { row: 1, col: 3 });
    tester.assertNotNull(result, '应该可以直线连接');
    tester.assertEqual(result.type, 'direct', '连接类型应为direct');
});

tester.test('路径检测 - 直线连接（同列）', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案
    game.board[0][1] = '🍎';
    game.board[3][1] = '🍎';
    
    const result = game.canConnect({ row: 0, col: 1 }, { row: 3, col: 1 });
    tester.assertNotNull(result, '应该可以直线连接');
    tester.assertEqual(result.type, 'direct', '连接类型应为direct');
});

tester.test('路径检测 - 直线连接被阻挡', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案和障碍物
    game.board[1][0] = '🍎';
    game.board[1][2] = '🍌'; // 障碍物
    game.board[1][3] = '🍎';
    
    const result = game.canConnect({ row: 1, col: 0 }, { row: 1, col: 3 });
    tester.assertNull(result, '直线连接应被阻挡');
});

tester.test('路径检测 - 一次转弯连接', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案（L形）
    game.board[0][0] = '🍎';
    game.board[2][2] = '🍎';
    
    const result = game.canConnect({ row: 0, col: 0 }, { row: 2, col: 2 });
    tester.assertNotNull(result, '应该可以通过一次转弯连接');
    tester.assertEqual(result.type, 'oneTurn', '连接类型应为oneTurn');
});

tester.test('路径检测 - 两次转弯连接', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案和障碍物
    game.board[0][0] = '🍎';
    game.board[0][1] = '🍌'; // 障碍物
    game.board[1][0] = '🍌'; // 障碍物
    game.board[2][2] = '🍎';
    
    const result = game.canConnect({ row: 0, col: 0 }, { row: 2, col: 2 });
    tester.assertNotNull(result, '应该可以通过两次转弯连接');
    tester.assertEqual(result.type, 'twoTurn', '连接类型应为twoTurn');
});

tester.test('路径检测 - 边界连接', () => {
    const game = new Game(4, 4);
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    // 设置两个相同图案在边界
    game.board[0][0] = '🍎';
    game.board[0][3] = '🍎';
    game.board[0][1] = '🍌'; // 阻挡直线
    
    const result = game.canConnect({ row: 0, col: 0 }, { row: 0, col: 3 });
    tester.assertNotNull(result, '应该可以通过边界连接');
});

// ==================== 选择和匹配测试 ====================

tester.test('选择图案 - 第一次选择', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    game.board[0][0] = '🍎';
    
    const result = game.selectCell(0, 0);
    tester.assert(result.success, '选择应成功');
    tester.assertEqual(result.action, 'select', '动作应为select');
    tester.assertNotNull(game.selected, '应有选中的格子');
});

tester.test('选择图案 - 取消选择', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    game.board[0][0] = '🍎';
    game.selected = { row: 0, col: 0 };
    
    const result = game.selectCell(0, 0);
    tester.assert(result.success, '操作应成功');
    tester.assertEqual(result.action, 'deselect', '动作应为deselect');
    tester.assertNull(game.selected, '不应有选中的格子');
});

tester.test('匹配图案 - 成功匹配', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 清空棋盘并设置两个可连接的相同图案
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    game.board[0][0] = '🍎';
    game.board[0][3] = '🍎';
    
    game.selected = { row: 0, col: 0 };
    const result = game.selectCell(0, 3);
    
    tester.assert(result.success, '匹配应成功');
    tester.assertEqual(result.action, 'match', '动作应为match');
    tester.assertNull(game.board[0][0], '第一个图案应被消除');
    tester.assertNull(game.board[0][3], '第二个图案应被消除');
    tester.assert(result.score > 0, '应获得分数');
});

tester.test('匹配图案 - 图案不同', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    game.board[0][0] = '🍎';
    game.board[0][1] = '🍌';
    
    game.selected = { row: 0, col: 0 };
    const result = game.selectCell(0, 1);
    
    tester.assert(result.success, '操作应成功');
    tester.assertEqual(result.action, 'select', '动作应为select');
    tester.assertEqual(game.selected.row, 0, '应选中新格子');
    tester.assertEqual(game.selected.col, 1, '应选中新格子');
});

// ==================== 提示功能测试 ====================

tester.test('提示功能 - 找到可消除的对', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 清空棋盘并设置两个可连接的相同图案
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    game.board[0][0] = '🍎';
    game.board[0][3] = '🍎';
    
    const hint = game.hint();
    tester.assertNotNull(hint, '应找到提示');
    tester.assertEqual(hint.pattern, '🍎', '提示的图案应为🍎');
});

tester.test('提示功能 - 无可消除的对', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 清空棋盘
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    
    const hint = game.hint();
    tester.assertNull(hint, '不应找到提示');
});

// ==================== 洗牌功能测试 ====================

tester.test('洗牌功能 - 保留位置', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 记录非空位置
    const positions = [];
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (game.board[i][j] !== null) {
                positions.push({ row: i, col: j });
            }
        }
    }
    
    game.shuffle();
    
    // 检查位置是否保留
    for (const pos of positions) {
        tester.assertNotNull(game.board[pos.row][pos.col], '位置应保留');
    }
});

tester.test('洗牌功能 - 图案打乱', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 记录原始图案
    const originalPatterns = [];
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            originalPatterns.push(game.board[i][j]);
        }
    }
    
    game.shuffle();
    
    // 收集洗牌后的图案
    const shuffledPatterns = [];
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            shuffledPatterns.push(game.board[i][j]);
        }
    }
    
    // 排序后比较（图案集合应相同）
    originalPatterns.sort();
    shuffledPatterns.sort();
    
    let same = true;
    for (let i = 0; i < originalPatterns.length; i++) {
        if (originalPatterns[i] !== shuffledPatterns[i]) {
            same = false;
            break;
        }
    }
    
    tester.assert(same, '图案集合应相同');
});

// ==================== 游戏状态管理测试 ====================

tester.test('游戏状态 - 开始游戏', () => {
    const game = new Game(8, 8);
    game.start();
    
    tester.assertEqual(game.gameState, 'playing', '状态应为playing');
    tester.assertEqual(game.score, 0, '分数应为0');
    tester.assertEqual(game.time, 0, '时间应为0');
});

tester.test('游戏状态 - 暂停游戏', () => {
    const game = new Game(8, 8);
    game.start();
    game.pause();
    
    tester.assertEqual(game.gameState, 'paused', '状态应为paused');
});

tester.test('游戏状态 - 恢复游戏', () => {
    const game = new Game(8, 8);
    game.start();
    game.pause();
    game.resume();
    
    tester.assertEqual(game.gameState, 'playing', '状态应为playing');
});

tester.test('游戏状态 - 游戏结束', () => {
    const game = new Game(2, 2);
    game.start();
    
    // 清空棋盘
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            game.board[i][j] = null;
        }
    }
    
    tester.assert(game.isGameOver(), '游戏应结束');
});

// ==================== 分数计算测试 ====================

tester.test('分数计算 - 基础分数', () => {
    const game = new Game(4, 4);
    game.gameState = 'playing';
    
    // 清空棋盘并设置两个可连接的相同图案
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            game.board[i][j] = null;
        }
    }
    game.board[0][0] = '🍎';
    game.board[0][3] = '🍎';
    
    const initialScore = game.score;
    game.selected = { row: 0, col: 0 };
    game.selectCell(0, 3);
    
    tester.assert(game.score > initialScore, '分数应增加');
});

// ==================== 运行测试 ====================

// 如果在浏览器中运行
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        console.log('在浏览器控制台中查看测试结果');
        tester.run();
    });
}

// 如果在Node.js中运行
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameTest, tester };
}
