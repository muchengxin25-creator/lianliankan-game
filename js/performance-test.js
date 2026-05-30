/**
 * 连连看游戏性能测试套件
 * 
 * 用于测试优化后的核心逻辑性能
 * 
 * @author 连连逻辑师
 * @version 1.0
 */

class PerformanceTest {
    constructor() {
        this.results = [];
        this.testCases = [];
    }

    /**
     * 添加测试用例
     * @param {string} name - 测试名称
     * @param {Function} testFn - 测试函数
     */
    addTest(name, testFn) {
        this.testCases.push({ name, testFn });
    }

    /**
     * 运行所有测试
     */
    async runAll() {
        console.log('========================================');
        console.log('  连连看游戏性能测试报告');
        console.log('========================================\n');

        for (const test of this.testCases) {
            console.log(`正在运行: ${test.name}`);
            const result = await this.runTest(test);
            this.results.push(result);
            this.printResult(result);
        }

        this.printSummary();
    }

    /**
     * 运行单个测试
     * @param {Object} test - 测试对象
     * @returns {Object} 测试结果
     */
    async runTest(test) {
        const startTime = performance.now();
        const startMemory = this.getMemoryUsage();

        try {
            const result = await test.testFn();
            const endTime = performance.now();
            const endMemory = this.getMemoryUsage();

            return {
                name: test.name,
                success: true,
                duration: endTime - startTime,
                memoryDelta: endMemory - startMemory,
                details: result
            };
        } catch (error) {
            const endTime = performance.now();
            return {
                name: test.name,
                success: false,
                duration: endTime - startTime,
                error: error.message
            };
        }
    }

    /**
     * 获取内存使用情况
     * @returns {number} 内存使用量（字节）
     */
    getMemoryUsage() {
        if (typeof process !== 'undefined' && process.memoryUsage) {
            return process.memoryUsage().heapUsed;
        }
        return 0;
    }

    /**
     * 打印单个测试结果
     * @param {Object} result - 测试结果
     */
    printResult(result) {
        const status = result.success ? '✓ 通过' : '✗ 失败';
        console.log(`  ${status} - 耗时: ${result.duration.toFixed(2)}ms`);
        
        if (result.memoryDelta !== 0) {
            console.log(`  内存变化: ${(result.memoryDelta / 1024).toFixed(2)}KB`);
        }
        
        if (result.details) {
            console.log(`  详情: ${JSON.stringify(result.details)}`);
        }
        
        if (result.error) {
            console.log(`  错误: ${result.error}`);
        }
        
        console.log('');
    }

    /**
     * 打印测试总结
     */
    printSummary() {
        console.log('========================================');
        console.log('  测试总结');
        console.log('========================================');
        
        const passed = this.results.filter(r => r.success).length;
        const failed = this.results.filter(r => !r.success).length;
        const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);
        
        console.log(`总计: ${this.results.length} 个测试`);
        console.log(`通过: ${passed} 个`);
        console.log(`失败: ${failed} 个`);
        console.log(`总耗时: ${totalDuration.toFixed(2)}ms`);
        console.log('');
    }
}

// 创建测试实例
const test = new PerformanceTest();

// ==================== 测试1: 棋盘初始化性能 ====================
test.addTest('棋盘初始化性能 (10x10)', () => {
    const iterations = 100;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        const game = new Game(10, 10);
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(2)}ms`,
        totalTime: `${(end - start).toFixed(2)}ms`
    };
});

// ==================== 测试2: 路径检测性能 ====================
test.addTest('路径检测性能 (直线连接)', () => {
    const game = new Game(10, 10);
    const iterations = 1000;
    const start = performance.now();
    
    // 测试直线连接
    for (let i = 0; i < iterations; i++) {
        const p1 = { row: 0, col: 0 };
        const p2 = { row: 0, col: 9 };
        game.canConnect(p1, p2);
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(4)}ms`,
        cacheStats: game.getCacheStats()
    };
});

test.addTest('路径检测性能 (一次转弯)', () => {
    const game = new Game(10, 10);
    const iterations = 1000;
    const start = performance.now();
    
    // 测试一次转弯连接
    for (let i = 0; i < iterations; i++) {
        const p1 = { row: 0, col: 0 };
        const p2 = { row: 9, col: 9 };
        game.canConnect(p1, p2);
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(4)}ms`,
        cacheStats: game.getCacheStats()
    };
});

test.addTest('路径检测性能 (两次转弯)', () => {
    const game = new Game(10, 10);
    const iterations = 1000;
    const start = performance.now();
    
    // 测试两次转弯连接
    for (let i = 0; i < iterations; i++) {
        const p1 = { row: 0, col: 0 };
        const p2 = { row: 9, col: 9 };
        game.canConnect(p1, p2);
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(4)}ms`,
        cacheStats: game.getCacheStats()
    };
});

// ==================== 测试3: 缓存效果 ====================
test.addTest('缓存命中率测试', () => {
    const game = new Game(10, 10);
    const iterations = 1000;
    
    // 第一次运行（缓存未命中）
    const start1 = performance.now();
    for (let i = 0; i < iterations; i++) {
        const p1 = { row: Math.floor(i / 10), col: i % 10 };
        const p2 = { row: Math.floor((i + 1) / 10), col: (i + 1) % 10 };
        game.canConnect(p1, p2);
    }
    const end1 = performance.now();
    const stats1 = game.getCacheStats();
    
    // 第二次运行（缓存命中）
    const start2 = performance.now();
    for (let i = 0; i < iterations; i++) {
        const p1 = { row: Math.floor(i / 10), col: i % 10 };
        const p2 = { row: Math.floor((i + 1) / 10), col: (i + 1) % 10 };
        game.canConnect(p1, p2);
    }
    const end2 = performance.now();
    const stats2 = game.getCacheStats();
    
    return {
        firstRun: {
            time: `${(end1 - start1).toFixed(2)}ms`,
            cacheStats: stats1
        },
        secondRun: {
            time: `${(end2 - start2).toFixed(2)}ms`,
            cacheStats: stats2
        },
        improvement: `${((end1 - start1) / (end2 - start2)).toFixed(2)}x`
    };
});

// ==================== 测试4: 提示功能性能 ====================
test.addTest('提示功能性能 (10x10)', () => {
    const game = new Game(10, 10);
    const iterations = 100;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        game.hint();
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(2)}ms`,
        totalTime: `${(end - start).toFixed(2)}ms`
    };
});

test.addTest('提示功能性能 (12x12)', () => {
    const game = new Game(12, 12);
    const iterations = 100;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        game.hint();
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(2)}ms`,
        totalTime: `${(end - start).toFixed(2)}ms`
    };
});

// ==================== 测试5: 洗牌性能 ====================
test.addTest('洗牌性能 (10x10)', () => {
    const game = new Game(10, 10);
    const iterations = 100;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        game.shuffle();
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(2)}ms`,
        totalTime: `${(end - start).toFixed(2)}ms`
    };
});

// ==================== 测试6: 边界外连接测试 ====================
test.addTest('边界外连接测试', () => {
    const game = new Game(10, 10);
    
    // 清空部分棋盘以测试边界连接
    for (let i = 0; i < 10; i++) {
        game.board[0][i] = null;
        game.board[9][i] = null;
        game.board[i][0] = null;
        game.board[i][9] = null;
    }
    
    game.clearCache();
    
    // 测试上边界外连接
    const test1 = game.canConnect({ row: 1, col: 1 }, { row: 1, col: 8 });
    
    // 测试左边界外连接
    const test2 = game.canConnect({ row: 1, col: 1 }, { row: 8, col: 1 });
    
    // 测试右边界外连接
    const test3 = game.canConnect({ row: 1, col: 8 }, { row: 8, col: 8 });
    
    // 测试下边界外连接
    const test4 = game.canConnect({ row: 8, col: 1 }, { row: 8, col: 8 });
    
    return {
        topBoundary: test1 !== null,
        leftBoundary: test2 !== null,
        rightBoundary: test3 !== null,
        bottomBoundary: test4 !== null,
        allPassed: test1 && test2 && test3 && test4
    };
});

// ==================== 测试7: 图案索引性能 ====================
test.addTest('图案索引性能', () => {
    const game = new Game(10, 10);
    const iterations = 1000;
    
    // 测试索引构建
    const start1 = performance.now();
    for (let i = 0; i < iterations; i++) {
        game.buildPatternIndex();
    }
    const end1 = performance.now();
    
    // 测试索引更新
    game.ensureIndexValid();
    const start2 = performance.now();
    for (let i = 0; i < iterations; i++) {
        game.updateIndex(0, 0, game.board[0][0], null);
        game.updateIndex(0, 0, null, game.board[0][1]);
    }
    const end2 = performance.now();
    
    return {
        buildIndex: {
            iterations,
            averageTime: `${((end1 - start1) / iterations).toFixed(4)}ms`
        },
        updateIndex: {
            iterations,
            averageTime: `${((end2 - start2) / iterations).toFixed(4)}ms`
        }
    };
});

// ==================== 测试8: 大规模测试 ====================
test.addTest('大规模路径检测 (10000次)', () => {
    const game = new Game(10, 10);
    const iterations = 10000;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        const row1 = Math.floor(Math.random() * 10);
        const col1 = Math.floor(Math.random() * 10);
        const row2 = Math.floor(Math.random() * 10);
        const col2 = Math.floor(Math.random() * 10);
        
        game.canConnect({ row: row1, col: col1 }, { row: row2, col: col2 });
    }
    
    const end = performance.now();
    const avgTime = (end - start) / iterations;
    
    return {
        iterations,
        averageTime: `${avgTime.toFixed(4)}ms`,
        totalTime: `${(end - start).toFixed(2)}ms`,
        operationsPerSecond: Math.floor(iterations / ((end - start) / 1000))
    };
});

// ==================== 测试9: 内存使用测试 ====================
test.addTest('内存使用测试', () => {
    const games = [];
    const start = performance.now();
    
    // 创建100个游戏实例
    for (let i = 0; i < 100; i++) {
        games.push(new Game(10, 10));
    }
    
    const end = performance.now();
    
    // 获取内存使用情况
    const memoryUsage = test.getMemoryUsage();
    
    return {
        gameInstances: 100,
        creationTime: `${(end - start).toFixed(2)}ms`,
        memoryUsage: memoryUsage > 0 ? `${(memoryUsage / 1024 / 1024).toFixed(2)}MB` : 'N/A'
    };
});

// ==================== 测试10: 确保有解测试 ====================
test.addTest('确保棋盘有解测试', () => {
    const iterations = 50;
    let successCount = 0;
    const start = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        const game = new Game(10, 10);
        game.initBoardWithSolution();
        if (game.hasValidMove()) {
            successCount++;
        }
    }
    
    const end = performance.now();
    
    return {
        iterations,
        successRate: `${(successCount / iterations * 100).toFixed(0)}%`,
        averageTime: `${((end - start) / iterations).toFixed(2)}ms`
    };
});

// 运行所有测试
if (typeof window !== 'undefined') {
    // 浏览器环境
    window.runPerformanceTests = () => test.runAll();
    console.log('性能测试已加载。运行 window.runPerformanceTests() 开始测试。');
} else if (typeof module !== 'undefined' && module.exports) {
    // Node.js 环境
    module.exports = { PerformanceTest, test };
}
