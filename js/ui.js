/**
 * 连连看游戏UI控制器
 * 
 * 负责处理用户界面交互和游戏渲染
 * 
 * @author 连连逻辑师
 * @version 3.0
 */

class GameUI {
    constructor() {
        // 游戏实例
        this.game = null;
        
        // 游戏配置
        this.gameMode = 'classic';
        this.difficulty = 'medium';
        
        // 计时器
        this.timer = null;
        
        // 路径绘制相关
        this.pathCanvas = null;
        this.pathCtx = null;
        
        // 道具数量
        this.items = {
            hint: 3,
            shuffle: 3,
            bomb: 1,
            freeze: 1
        };
        
        // 连击系统
        this.combo = 0;
        this.maxCombo = 0;
        this.lastMatchTime = 0;
        
        // 统计数据
        this.matches = 0;
        
        // 音效设置
        this.soundEnabled = true;
        this.musicEnabled = true;
        this.volume = 80;
        
        // 初始化
        this.initElements();
        this.initEventListeners();
        this.initPathCanvas();
        this.initParticles();
    }

    // ==================== 初始化 ====================

    /**
     * 初始化DOM元素引用
     */
    initElements() {
        // 开始界面
        this.startScreen = document.getElementById('start-screen');
        this.classicModeBtn = document.getElementById('classic-mode');
        this.challengeModeBtn = document.getElementById('challenge-mode');
        this.casualModeBtn = document.getElementById('casual-mode');
        this.easyBtn = document.getElementById('easy');
        this.mediumBtn = document.getElementById('medium');
        this.hardBtn = document.getElementById('hard');
        this.startBtn = document.getElementById('start-btn');

        // 游戏界面
        this.gameScreen = document.getElementById('game-screen');
        this.gameBoard = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.pauseBtn = document.getElementById('pause-btn');
        this.hintBtn = document.getElementById('hint-btn');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.bombBtn = document.getElementById('bomb-btn');
        this.freezeBtn = document.getElementById('freeze-btn');

        // 道具计数
        this.hintCount = document.getElementById('hint-count');
        this.shuffleCount = document.getElementById('shuffle-count');
        this.bombCount = document.getElementById('bomb-count');
        this.freezeCount = document.getElementById('freeze-count');

        // 进度条
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');

        // 连击显示
        this.comboDisplay = document.getElementById('combo-display');
        this.comboCount = document.getElementById('combo-count');

        // 暂停界面
        this.pauseScreen = document.getElementById('pause-screen');
        this.resumeBtn = document.getElementById('resume-btn');
        this.quitBtn = document.getElementById('quit-btn');
        this.restartPauseBtn = document.getElementById('restart-pause-btn');
        this.pauseScore = document.getElementById('pause-score');
        this.pauseTime = document.getElementById('pause-time');
        this.soundToggle = document.getElementById('sound-toggle');
        this.musicToggle = document.getElementById('music-toggle');
        this.volumeSlider = document.getElementById('volume-slider');

        // 结束界面
        this.endScreen = document.getElementById('end-screen');
        this.finalScoreElement = document.getElementById('final-score');
        this.finalTimeElement = document.getElementById('final-time');
        this.finalComboElement = document.getElementById('final-combo');
        this.finalMatchesElement = document.getElementById('final-matches');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.backToMenuBtn = document.getElementById('back-to-menu-btn');
        this.resultIcon = document.getElementById('result-icon');
        this.resultTitle = document.getElementById('result-title');
        this.resultSubtitle = document.getElementById('result-subtitle');
        this.starRating = document.getElementById('star-rating');
        this.achievements = document.getElementById('achievements');

        // 加载界面
        this.loadingScreen = document.getElementById('loading-screen');

        // 消息容器
        this.messageContainer = document.getElementById('message-container');
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // 开始界面事件
        this.classicModeBtn.addEventListener('click', () => this.setGameMode('classic'));
        this.challengeModeBtn.addEventListener('click', () => this.setGameMode('challenge'));
        this.casualModeBtn.addEventListener('click', () => this.setGameMode('casual'));
        this.easyBtn.addEventListener('click', () => this.setDifficulty('easy'));
        this.mediumBtn.addEventListener('click', () => this.setDifficulty('medium'));
        this.hardBtn.addEventListener('click', () => this.setDifficulty('hard'));
        this.startBtn.addEventListener('click', () => this.startGame());

        // 游戏界面事件
        this.pauseBtn.addEventListener('click', () => this.pauseGame());
        this.hintBtn.addEventListener('click', () => this.showHint());
        this.shuffleBtn.addEventListener('click', () => this.shuffleBoard());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.bombBtn.addEventListener('click', () => this.useBomb());
        this.freezeBtn.addEventListener('click', () => this.useFreeze());

        // 暂停界面事件
        this.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.quitBtn.addEventListener('click', () => this.quitGame());
        this.restartPauseBtn.addEventListener('click', () => this.restartGame());
        this.soundToggle.addEventListener('change', (e) => this.toggleSound(e.target.checked));
        this.musicToggle.addEventListener('change', (e) => this.toggleMusic(e.target.checked));
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));

        // 结束界面事件
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.backToMenuBtn.addEventListener('click', () => this.backToMenu());

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    /**
     * 初始化路径绘制画布
     */
    initPathCanvas() {
        this.pathCanvas = document.createElement('canvas');
        this.pathCanvas.id = 'path-canvas';
        this.pathCanvas.style.position = 'absolute';
        this.pathCanvas.style.top = '0';
        this.pathCanvas.style.left = '0';
        this.pathCanvas.style.pointerEvents = 'none';
        this.pathCanvas.style.zIndex = '10';
        this.pathCtx = this.pathCanvas.getContext('2d');
    }

    /**
     * 初始化粒子背景
     */
    initParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;

        const particleCount = 20;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.animationDuration = (15 + Math.random() * 10) + 's';
            particle.style.width = (5 + Math.random() * 10) + 'px';
            particle.style.height = particle.style.width;
            particlesContainer.appendChild(particle);
        }
    }

    // ==================== 游戏控制 ====================

    /**
     * 设置游戏模式
     */
    setGameMode(mode) {
        this.gameMode = mode;
        this.updateModeButtons(mode);
    }

    /**
     * 设置游戏难度
     */
    setDifficulty(diff) {
        this.difficulty = diff;
        this.updateDifficultyButtons(diff);
    }

    /**
     * 更新模式按钮状态
     */
    updateModeButtons(mode) {
        const buttons = [this.classicModeBtn, this.challengeModeBtn, this.casualModeBtn];
        buttons.forEach(btn => btn.classList.remove('active'));
        
        switch (mode) {
            case 'classic':
                this.classicModeBtn.classList.add('active');
                break;
            case 'challenge':
                this.challengeModeBtn.classList.add('active');
                break;
            case 'casual':
                this.casualModeBtn.classList.add('active');
                break;
        }
    }

    /**
     * 更新难度按钮状态
     */
    updateDifficultyButtons(diff) {
        const buttons = [this.easyBtn, this.mediumBtn, this.hardBtn];
        buttons.forEach(btn => btn.classList.remove('active'));
        
        switch (diff) {
            case 'easy':
                this.easyBtn.classList.add('active');
                break;
            case 'medium':
                this.mediumBtn.classList.add('active');
                break;
            case 'hard':
                this.hardBtn.classList.add('active');
                break;
        }
    }

    /**
     * 开始游戏
     */
    startGame() {
        // 重置道具
        this.items = {
            hint: 3,
            shuffle: 3,
            bomb: 1,
            freeze: 1
        };
        this.updateItemCount();

        // 重置连击
        this.combo = 0;
        this.maxCombo = 0;
        this.matches = 0;

        // 根据难度设置棋盘大小
        let rows, cols;
        switch (this.difficulty) {
            case 'easy':
                rows = 8;
                cols = 8;
                break;
            case 'medium':
                rows = 10;
                cols = 10;
                break;
            case 'hard':
                rows = 12;
                cols = 12;
                break;
            default:
                rows = 10;
                cols = 10;
        }

        // 创建游戏实例
        this.game = new Game(rows, cols, this.gameMode);
        this.game.start();

        // 渲染游戏棋盘
        this.renderBoard();

        // 更新分数和时间
        this.updateScore();
        this.updateTime();
        this.updateProgress();

        // 开始计时
        this.startTimer();

        // 显示游戏界面
        this.showScreen('game');
    }

    /**
     * 暂停游戏
     */
    pauseGame() {
        if (!this.game || this.game.gameState !== 'playing') return;
        
        this.game.pause();
        
        // 更新暂停界面数据
        this.pauseScore.textContent = this.game.score;
        this.pauseTime.textContent = formatTime(this.game.time);
        
        this.showScreen('pause');
    }

    /**
     * 恢复游戏
     */
    resumeGame() {
        if (!this.game || this.game.gameState !== 'paused') return;
        
        this.game.resume();
        this.showScreen('game');
    }

    /**
     * 退出游戏
     */
    quitGame() {
        this.stopTimer();
        this.showScreen('start');
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        this.stopTimer();
        this.startGame();
    }

    /**
     * 返回主菜单
     */
    backToMenu() {
        this.stopTimer();
        this.showScreen('start');
    }

    /**
     * 结束游戏
     */
    endGame(isWin = true) {
        this.stopTimer();
        
        // 更新结果界面
        this.finalScoreElement.textContent = this.game.score;
        this.finalTimeElement.textContent = formatTime(this.game.time);
        this.finalComboElement.textContent = this.maxCombo;
        this.finalMatchesElement.textContent = this.matches;

        // 设置结果标题和图标
        if (isWin) {
            this.resultIcon.textContent = '🎉';
            this.resultTitle.textContent = '游戏胜利';
            this.resultSubtitle.textContent = '恭喜你完成了挑战！';
        } else {
            this.resultIcon.textContent = '😢';
            this.resultTitle.textContent = '游戏结束';
            this.resultSubtitle.textContent = '再接再厉！';
        }

        // 计算星级
        this.calculateStars();

        // 显示成就
        this.showAchievements();

        this.showScreen('end');
    }

    /**
     * 计算星级评价
     */
    calculateStars() {
        const stars = this.starRating.querySelectorAll('.star');
        let starCount = 1;

        // 根据分数和时间计算星级
        const scorePerSecond = this.game.score / Math.max(this.game.time, 1);
        
        if (scorePerSecond > 5) {
            starCount = 3;
        } else if (scorePerSecond > 2) {
            starCount = 2;
        }

        // 动画显示星星
        stars.forEach((star, index) => {
            setTimeout(() => {
                if (index < starCount) {
                    star.classList.add('active');
                } else {
                    star.classList.remove('active');
                }
            }, index * 300);
        });
    }

    /**
     * 显示成就
     */
    showAchievements() {
        const achievementList = this.achievements.querySelector('.achievement-list');
        achievementList.innerHTML = '';

        const unlockedAchievements = [];

        // 闪电侠 - 快速完成
        if (this.game.time < 120) {
            unlockedAchievements.push({
                icon: '⚡',
                name: '闪电侠'
            });
        }

        // 精准射手 - 高连击
        if (this.maxCombo >= 5) {
            unlockedAchievements.push({
                icon: '🎯',
                name: '精准射手'
            });
        }

        // 分数大师 - 高分
        if (this.game.score > 5000) {
            unlockedAchievements.push({
                icon: '👑',
                name: '分数大师'
            });
        }

        // 显示成就
        unlockedAchievements.forEach((achievement, index) => {
            const achievementEl = document.createElement('div');
            achievementEl.className = 'achievement unlocked';
            achievementEl.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <span class="achievement-name">${achievement.name}</span>
            `;
            achievementEl.style.animationDelay = `${index * 0.2}s`;
            achievementList.appendChild(achievementEl);
        });

        if (unlockedAchievements.length === 0) {
            this.achievements.style.display = 'none';
        } else {
            this.achievements.style.display = 'block';
        }
    }

    // ==================== 游戏功能 ====================

    /**
     * 显示提示
     */
    showHint() {
        if (!this.game || this.game.gameState !== 'playing') return;
        if (this.items.hint <= 0) {
            this.showMessage('提示次数已用完！');
            return;
        }

        const hint = this.game.hint();
        if (hint) {
            this.items.hint--;
            this.updateItemCount();

            // 高亮提示的两个单元格
            const cells = this.gameBoard.querySelectorAll('.cell');
            const firstIndex = hint.first.row * this.game.cols + hint.first.col;
            const secondIndex = hint.second.row * this.game.cols + hint.second.col;

            cells[firstIndex].classList.add('hint');
            cells[secondIndex].classList.add('hint');

            // 绘制连接路径
            this.drawPath(hint.path);

            // 3秒后取消高亮
            setTimeout(() => {
                cells[firstIndex].classList.remove('hint');
                cells[secondIndex].classList.remove('hint');
                this.clearPath();
            }, 3000);
        } else {
            this.showMessage('没有可消除的图案了！');
        }
    }

    /**
     * 洗牌
     */
    shuffleBoard() {
        if (!this.game || this.game.gameState !== 'playing') return;
        if (this.items.shuffle <= 0) {
            this.showMessage('洗牌次数已用完！');
            return;
        }

        const result = this.game.shuffle();
        
        if (result.success) {
            this.items.shuffle--;
            this.updateItemCount();
            this.renderBoard();
            
            if (result.message) {
                this.showMessage(result.message);
            }
        } else {
            this.showMessage(result.message || '洗牌失败');
        }
    }

    /**
     * 使用炸弹
     */
    useBomb() {
        if (!this.game || this.game.gameState !== 'playing') return;
        if (this.items.bomb <= 0) {
            this.showMessage('炸弹已用完！');
            return;
        }

        // 找到一对可消除的图案并消除
        const hint = this.game.hint();
        if (hint) {
            this.items.bomb--;
            this.updateItemCount();

            // 直接消除这对图案
            this.game.board[hint.first.row][hint.first.col] = null;
            this.game.board[hint.second.row][hint.second.col] = null;
            this.game.score += 50;
            this.matches++;

            this.renderBoard();
            this.updateScore();
            this.updateProgress();

            this.showMessage('💣 炸弹消除成功！+50分');

            // 检查游戏是否结束
            if (this.game.isGameOver()) {
                setTimeout(() => this.endGame(true), 500);
            }
        } else {
            this.showMessage('没有可消除的图案！');
        }
    }

    /**
     * 使用冻结时间
     */
    useFreeze() {
        if (!this.game || this.game.gameState !== 'playing') return;
        if (this.items.freeze <= 0) {
            this.showMessage('冻结道具已用完！');
            return;
        }

        this.items.freeze--;
        this.updateItemCount();

        // 暂停计时30秒
        this.stopTimer();
        this.showMessage('❄️ 时间冻结30秒！');

        setTimeout(() => {
            if (this.game && this.game.gameState === 'playing') {
                this.startTimer();
                this.showMessage('时间恢复流动');
            }
        }, 30000);
    }

    /**
     * 更新道具数量显示
     */
    updateItemCount() {
        this.hintCount.textContent = this.items.hint;
        this.shuffleCount.textContent = this.items.shuffle;
        this.bombCount.textContent = this.items.bomb;
        this.freezeCount.textContent = this.items.freeze;

        // 禁用已用完的道具
        this.hintBtn.disabled = this.items.hint <= 0;
        this.shuffleBtn.disabled = this.items.shuffle <= 0;
        this.bombBtn.disabled = this.items.bomb <= 0;
        this.freezeBtn.disabled = this.items.freeze <= 0;
    }

    /**
     * 处理单元格点击
     */
    handleCellClick(row, col) {
        if (!this.game || this.game.gameState !== 'playing') return;

        const result = this.game.selectCell(row, col);

        if (!result.success) {
            if (result.message) {
                this.showMessage(result.message);
            }
            return;
        }

        switch (result.action) {
            case 'select':
                this.renderBoard();
                break;

            case 'deselect':
                this.renderBoard();
                break;

            case 'match':
                this.handleMatch(result);
                break;
        }
    }

    /**
     * 处理匹配成功
     */
    handleMatch(result) {
        // 更新连击（使用Game类的连击数据）
        this.combo = result.combo || this.game.combo;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.lastMatchTime = Date.now();
        this.matches++;

        // 更新连击显示
        this.updateCombo();

        // 立即更新界面（消除图案）
        this.renderBoard();
        this.updateScore();
        this.updateProgress();

        // 绘制连接路径（在消除后显示）
        this.drawPath(result.path);

        // 显示分数动画
        this.showScoreAnimation(result.score, this.combo);

        // 延迟清除路径
        setTimeout(() => {
            this.clearPath();

            // 检查游戏是否结束
            if (result.isGameOver) {
                this.endGame(true);
            } else if (result.needShuffle) {
                this.showMessage(result.message);
            }
        }, 400);
    }

    /**
     * 更新连击显示
     */
    updateCombo() {
        if (this.combo > 1) {
            this.comboDisplay.classList.add('active');
            this.comboCount.textContent = this.combo;
        } else {
            this.comboDisplay.classList.remove('active');
        }
    }

    /**
     * 处理键盘按键
     */
    handleKeyPress(e) {
        if (!this.game) return;

        switch (e.key) {
            case 'Escape':
                if (this.game.gameState === 'playing') {
                    this.pauseGame();
                } else if (this.game.gameState === 'paused') {
                    this.resumeGame();
                }
                break;
            case 'h':
            case 'H':
                if (this.game.gameState === 'playing') {
                    this.showHint();
                }
                break;
            case 's':
            case 'S':
                if (this.game.gameState === 'playing') {
                    this.shuffleBoard();
                }
                break;
            case 'r':
            case 'R':
                if (this.game.gameState === 'playing' || 
                    this.game.gameState === 'paused') {
                    this.restartGame();
                }
                break;
        }
    }

    /**
     * 切换音效
     */
    toggleSound(enabled) {
        this.soundEnabled = enabled;
    }

    /**
     * 切换音乐
     */
    toggleMusic(enabled) {
        this.musicEnabled = enabled;
    }

    /**
     * 设置音量
     */
    setVolume(value) {
        this.volume = value;
    }

    // ==================== 渲染 ====================

    /**
     * 渲染游戏棋盘
     */
    renderBoard() {
        if (!this.game) return;

        this.gameBoard.innerHTML = '';

        // 设置棋盘网格
        this.gameBoard.style.gridTemplateRows = `repeat(${this.game.rows}, 1fr)`;
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.game.cols}, 1fr)`;

        // 渲染每个单元格
        for (let i = 0; i < this.game.rows; i++) {
            for (let j = 0; j < this.game.cols; j++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = i;
                cell.dataset.col = j;

                const pattern = this.game.board[i][j];
                if (pattern === null) {
                    cell.classList.add('empty');
                } else {
                    cell.textContent = pattern;
                    cell.addEventListener('click', () => this.handleCellClick(i, j));
                }

                // 检查是否是选中的单元格
                if (this.game.selected && 
                    this.game.selected.row === i && 
                    this.game.selected.col === j) {
                    cell.classList.add('selected');
                }

                this.gameBoard.appendChild(cell);
            }
        }

        // 添加路径画布
        this.gameBoard.appendChild(this.pathCanvas);
        this.updatePathCanvasSize();
    }

    /**
     * 更新路径画布大小
     */
    updatePathCanvasSize() {
        const rect = this.gameBoard.getBoundingClientRect();
        this.pathCanvas.width = rect.width;
        this.pathCanvas.height = rect.height;
    }

    /**
     * 绘制连接路径
     */
    drawPath(path) {
        if (!path || path.length < 2) return;

        this.updatePathCanvasSize();
        this.clearPath();

        const ctx = this.pathCtx;
        const cellWidth = this.pathCanvas.width / this.game.cols;
        const cellHeight = this.pathCanvas.height / this.game.rows;

        // 设置画笔样式
        ctx.strokeStyle = '#FF6B6B';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#FF6B6B';
        ctx.shadowBlur = 15;

        // 开始绘制路径
        ctx.beginPath();
        
        path.forEach((point, index) => {
            let x, y;
            
            if (point.row < 0) {
                y = 0;
            } else if (point.row >= this.game.rows) {
                y = this.pathCanvas.height;
            } else {
                y = point.row * cellHeight + cellHeight / 2;
            }

            if (point.col < 0) {
                x = 0;
            } else if (point.col >= this.game.cols) {
                x = this.pathCanvas.width;
            } else {
                x = point.col * cellWidth + cellWidth / 2;
            }

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    }

    /**
     * 清除路径
     */
    clearPath() {
        if (this.pathCtx) {
            this.pathCtx.clearRect(0, 0, this.pathCanvas.width, this.pathCanvas.height);
        }
    }

    /**
     * 显示分数动画
     */
    showScoreAnimation(score, combo) {
        const scorePopup = document.createElement('div');
        scorePopup.className = 'score-popup';
        scorePopup.textContent = `+${score}`;
        
        if (combo > 1) {
            scorePopup.textContent += ` (${combo}连击!)`;
        }

        this.gameBoard.appendChild(scorePopup);

        setTimeout(() => {
            scorePopup.remove();
        }, 1000);
    }

    /**
     * 显示消息
     */
    showMessage(message) {
        const messageEl = document.createElement('div');
        messageEl.className = 'game-message';
        messageEl.textContent = message;

        this.messageContainer.appendChild(messageEl);

        setTimeout(() => {
            messageEl.remove();
        }, 2000);
    }

    // ==================== 界面切换 ====================

    /**
     * 显示指定界面
     */
    showScreen(screen) {
        // 隐藏所有界面
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
        this.endScreen.classList.add('hidden');
        this.loadingScreen.classList.add('hidden');

        // 显示指定界面
        switch (screen) {
            case 'start':
                this.startScreen.classList.remove('hidden');
                break;
            case 'game':
                this.gameScreen.classList.remove('hidden');
                break;
            case 'pause':
                this.pauseScreen.classList.remove('hidden');
                break;
            case 'end':
                this.endScreen.classList.remove('hidden');
                break;
            case 'loading':
                this.loadingScreen.classList.remove('hidden');
                break;
        }
    }

    // ==================== 计时器 ====================

    /**
     * 开始计时
     */
    startTimer() {
        this.stopTimer();
        
        this.timer = setInterval(() => {
            if (this.game && this.game.gameState === 'playing') {
                this.game.time++;
                this.updateTime();

                // 挑战模式：检查时间限制
                if (this.gameMode === 'challenge') {
                    this.checkTimeLimit();
                }
            }
        }, 1000);
    }

    /**
     * 停止计时
     */
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * 检查时间限制（挑战模式）
     */
    checkTimeLimit() {
        const timeLimits = {
            easy: 300,
            medium: 480,
            hard: 600
        };

        const limit = timeLimits[this.difficulty];
        if (this.game.time >= limit) {
            this.showMessage('时间到！');
            this.endGame(false);
        }
    }

    // ==================== 更新显示 ====================

    /**
     * 更新分数显示
     */
    updateScore() {
        if (this.game) {
            this.scoreElement.textContent = this.game.score;
        }
    }

    /**
     * 更新时间显示
     */
    updateTime() {
        if (this.game) {
            this.timeElement.textContent = formatTime(this.game.time);
        }
    }

    /**
     * 更新进度条
     */
    updateProgress() {
        if (!this.game) return;

        let totalCells = 0;
        let remainingCells = 0;

        for (let i = 0; i < this.game.rows; i++) {
            for (let j = 0; j < this.game.cols; j++) {
                if (this.game.board[i][j] !== null) {
                    remainingCells++;
                }
                totalCells++;
            }
        }

        const progress = ((totalCells - remainingCells) / totalCells) * 100;
        this.progressFill.style.width = progress + '%';
        this.progressText.textContent = `剩余: ${remainingCells}`;
    }
}

// 页面加载完成后初始化游戏UI
window.addEventListener('DOMContentLoaded', () => {
    const gameUI = new GameUI();
    window.gameUI = gameUI;
});
