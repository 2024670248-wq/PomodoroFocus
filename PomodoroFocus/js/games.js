/**
 * Games Module - 2048, Sudoku, and Block Blast mini-games
 */

// ============================================
// 2048 Game - IMPROVED with smooth animations
// ============================================
var Game2048 = {
    grid: [],
    score: 0,
    bestScore: parseInt(localStorage.getItem('pomodoro_2048_best')) || 0,
    size: 4,
    gameOver: false,
    isAnimating: false,
    tileElements: [],
    animationQueue: [],

    init: function() {
        this.bestScore = parseInt(localStorage.getItem('pomodoro_2048_best')) || 0;
        document.getElementById('bestScore2048').textContent = this.bestScore;
        this.reset();
        this.setupKeyboard();
        this.setupTouch();
    },

    reset: function() {
        this.grid = Array.from({ length: this.size }, () => Array(this.size).fill(0));
        this.score = 0;
        this.gameOver = false;
        this.tileElements = [];
        this.animationQueue = [];
        document.getElementById('gameOver2048').style.display = 'none';
        document.getElementById('score2048').textContent = '0';
        this.addRandomTile();
        this.addRandomTile();
        this.render();
    },

    addRandomTile: function() {
        var empty = [];
        for (var r = 0; r < this.size; r++) {
            for (var c = 0; c < this.size; c++) {
                if (this.grid[r][c] === 0) empty.push({r: r, c: c});
            }
        }
        if (empty.length === 0) return;
        var pos = empty[Math.floor(Math.random() * empty.length)];
        this.grid[pos.r][pos.c] = Math.random() < 0.9 ? 2 : 4;
        // Store the new tile position for animation
        if (!this.tileElements) this.tileElements = [];
        this.tileElements.push({
            row: pos.r,
            col: pos.c,
            value: this.grid[pos.r][pos.c],
            element: null,
            scale: 0
        });
    },

    render: function() {
        var board = document.getElementById('board2048');
        // Clear board but keep container fixed
        board.innerHTML = '';
        board.style.display = 'grid';
        board.style.gridTemplateColumns = 'repeat(' + this.size + ', 1fr)';
        board.style.gap = '8px';
        board.style.width = '360px';
        board.style.height = '360px';
        board.style.background = '#bbada0';
        board.style.padding = '10px';
        board.style.borderRadius = '12px';
        board.style.position = 'relative';
        
        // Create all cells first (empty background)
        var cells = [];
        for (var r = 0; r < this.size; r++) {
            for (var c = 0; c < this.size; c++) {
                var cell = document.createElement('div');
                cell.className = 'tile-cell';
                cell.style.cssText = `
                    background: #cdc1b4;
                    border-radius: 6px;
                    aspect-ratio: 1;
                `;
                board.appendChild(cell);
                cells.push(cell);
            }
        }

        // Then overlay tiles on top
        var tileContainer = document.createElement('div');
        tileContainer.style.cssText = `
            position: absolute;
            top: 10px;
            left: 10px;
            right: 10px;
            bottom: 10px;
            display: grid;
            grid-template-columns: repeat(${this.size}, 1fr);
            grid-template-rows: repeat(${this.size}, 1fr);
            gap: 8px;
            pointer-events: none;
        `;
        board.appendChild(tileContainer);

        // Render tiles with positions
        this.tileElements = [];
        for (var r = 0; r < this.size; r++) {
            for (var c = 0; c < this.size; c++) {
                var val = this.grid[r][c];
                if (val > 0) {
                    var tile = document.createElement('div');
                    tile.className = 'tile tile-' + val;
                    tile.textContent = val;
                    tile.style.cssText = `
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: ${val >= 128 ? '1.4rem' : '2rem'};
                        font-weight: 800;
                        border-radius: 6px;
                        transition: all 0.12s ease;
                        background: ${this.getTileColor(val)};
                        color: ${val <= 4 ? '#776e65' : '#f9f6f2'};
                        grid-row: ${r + 1};
                        grid-column: ${c + 1};
                        z-index: 2;
                        transform: scale(1);
                    `;
                    tileContainer.appendChild(tile);
                    this.tileElements.push({
                        row: r,
                        col: c,
                        value: val,
                        element: tile,
                        scale: 1
                    });
                }
            }
        }

        document.getElementById('score2048').textContent = this.score;
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('pomodoro_2048_best', this.bestScore);
            document.getElementById('bestScore2048').textContent = this.bestScore;
        }
    },

    getTileColor: function(val) {
        var colors = {
            2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563',
            32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61',
            512: '#edc850', 1024: '#edc53f', 2048: '#edc22e'
        };
        return colors[val] || '#edc22e';
    },

    animateTile: function(tile, fromRow, fromCol, toRow, toCol, callback) {
        // Simple direct render - the grid handles positioning
        // Just update the grid data and re-render
        if (callback) callback();
    },

    move: function(direction) {
        if (this.gameOver || this.isAnimating) return;
        
        var moved = false;
        var self = this;
        this.isAnimating = true;

        var oldGrid = this.grid.map(function(row) { return row.slice(); });

        if (direction === 'left') this.moveLeft();
        else if (direction === 'right') this.moveRight();
        else if (direction === 'up') this.moveUp();
        else if (direction === 'down') this.moveDown();

        for (var r = 0; r < this.size; r++) {
            for (var c = 0; c < this.size; c++) {
                if (this.grid[r][c] !== oldGrid[r][c]) {
                    moved = true;
                    break;
                }
            }
            if (moved) break;
        }

        if (moved) {
            this.render();
            // Add new tile with pop animation
            this.addRandomTile();
            // Re-render with new tile
            this.render();
            
            // Add pop animation to new tiles
            setTimeout(function() {
                var tiles = document.querySelectorAll('#board2048 .tile');
                tiles.forEach(function(t) {
                    t.style.transition = 'transform 0.15s ease';
                    t.style.transform = 'scale(1.1)';
                    setTimeout(function() {
                        t.style.transform = 'scale(1)';
                    }, 100);
                });
            }, 50);

            if (this.isGameOver()) {
                this.gameOver = true;
                document.getElementById('gameOver2048').style.display = 'flex';
            }
        }
        
        this.isAnimating = false;
    },

    moveLeft: function() {
        for (var r = 0; r < this.size; r++) {
            var row = this.grid[r].filter(function(v) { return v !== 0; });
            var newRow = [];
            var i = 0;
            while (i < row.length) {
                if (i + 1 < row.length && row[i] === row[i + 1]) {
                    newRow.push(row[i] * 2);
                    this.score += row[i] * 2;
                    i += 2;
                } else {
                    newRow.push(row[i]);
                    i++;
                }
            }
            while (newRow.length < this.size) newRow.push(0);
            this.grid[r] = newRow;
        }
    },

    moveRight: function() {
        for (var r = 0; r < this.size; r++) {
            var row = this.grid[r].filter(function(v) { return v !== 0; });
            var newRow = [];
            var i = row.length - 1;
            while (i >= 0) {
                if (i - 1 >= 0 && row[i] === row[i - 1]) {
                    newRow.unshift(row[i] * 2);
                    this.score += row[i] * 2;
                    i -= 2;
                } else {
                    newRow.unshift(row[i]);
                    i--;
                }
            }
            while (newRow.length < this.size) newRow.unshift(0);
            this.grid[r] = newRow;
        }
    },

    moveUp: function() {
        for (var c = 0; c < this.size; c++) {
            var col = [];
            for (var r = 0; r < this.size; r++) {
                if (this.grid[r][c] !== 0) col.push(this.grid[r][c]);
            }
            var newCol = [];
            var i = 0;
            while (i < col.length) {
                if (i + 1 < col.length && col[i] === col[i + 1]) {
                    newCol.push(col[i] * 2);
                    this.score += col[i] * 2;
                    i += 2;
                } else {
                    newCol.push(col[i]);
                    i++;
                }
            }
            while (newCol.length < this.size) newCol.push(0);
            for (var r = 0; r < this.size; r++) {
                this.grid[r][c] = newCol[r];
            }
        }
    },

    moveDown: function() {
        for (var c = 0; c < this.size; c++) {
            var col = [];
            for (var r = 0; r < this.size; r++) {
                if (this.grid[r][c] !== 0) col.push(this.grid[r][c]);
            }
            var newCol = [];
            var i = col.length - 1;
            while (i >= 0) {
                if (i - 1 >= 0 && col[i] === col[i - 1]) {
                    newCol.unshift(col[i] * 2);
                    this.score += col[i] * 2;
                    i -= 2;
                } else {
                    newCol.unshift(col[i]);
                    i--;
                }
            }
            while (newCol.length < this.size) newCol.unshift(0);
            for (var r = 0; r < this.size; r++) {
                this.grid[r][c] = newCol[r];
            }
        }
    },

    isGameOver: function() {
        for (var r = 0; r < this.size; r++) {
            for (var c = 0; c < this.size; c++) {
                if (this.grid[r][c] === 0) return false;
                if (r < this.size - 1 && this.grid[r][c] === this.grid[r + 1][c]) return false;
                if (c < this.size - 1 && this.grid[r][c] === this.grid[r][c + 1]) return false;
            }
        }
        return true;
    },

    setupKeyboard: function() {
        var self = this;
        document.addEventListener('keydown', function(e) {
            var key = e.key;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
                e.preventDefault();
                var dir = key.replace('Arrow', '').toLowerCase();
                self.move(dir);
            }
        });
    },

    setupTouch: function() {
        var board = document.getElementById('board2048');
        var startX, startY;
        var self = this;
        board.addEventListener('touchstart', function(e) {
            var touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
        });
        board.addEventListener('touchmove', function(e) {
            e.preventDefault();
        });
        board.addEventListener('touchend', function(e) {
            if (!startX || !startY) return;
            var touch = e.changedTouches[0];
            var dx = touch.clientX - startX;
            var dy = touch.clientY - startY;
            if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
            if (Math.abs(dx) > Math.abs(dy)) {
                self.move(dx > 0 ? 'right' : 'left');
            } else {
                self.move(dy > 0 ? 'down' : 'up');
            }
            startX = null;
            startY = null;
        });
    }
};

// ============================================
// Sudoku Game (UNCHANGED)
// ============================================
var SudokuGame = {
    board: [],
    solution: [],
    given: [],
    selectedCell: null,
    selectedNumber: null,
    mistakes: 0,
    maxMistakes: 3,
    difficulty: 'medium',
    isSolved: false,

    init: function() {
        this.difficulty = document.getElementById('sudokuDifficulty').value;
        this.newGame();
    },

    newGame: function() {
        this.difficulty = document.getElementById('sudokuDifficulty').value;
        this.mistakes = 0;
        this.isSolved = false;
        this.selectedCell = null;
        this.selectedNumber = null;
        document.getElementById('sudokuMistakes').textContent = '0/' + this.maxMistakes;
        document.getElementById('sudokuVictory').style.display = 'none';
        
        var puzzle = this.generatePuzzle();
        this.solution = puzzle.solution;
        this.board = puzzle.puzzle;
        this.given = puzzle.given;
        this.render();
        this.clearHighlights();
    },

    generatePuzzle: function() {
        var board = Array.from({ length: 9 }, function() { return Array(9).fill(0); });
        this.solveBoard(board);
        var solution = board.map(function(row) { return row.slice(); });
        
        var removeCount = this.difficulty === 'easy' ? 30 : this.difficulty === 'medium' ? 45 : 55;
        var puzzle = solution.map(function(row) { return row.slice(); });
        var given = Array.from({ length: 9 }, function() { return Array(9).fill(false); });
        
        var positions = [];
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                positions.push({r: r, c: c});
            }
        }
        for (var i = positions.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = positions[i];
            positions[i] = positions[j];
            positions[j] = temp;
        }
        
        for (var i = 0; i < removeCount && i < positions.length; i++) {
            var pos = positions[i];
            puzzle[pos.r][pos.c] = 0;
        }
        
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                given[r][c] = puzzle[r][c] !== 0;
            }
        }
        
        return { puzzle: puzzle, solution: solution, given: given };
    },

    solveBoard: function(board) {
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                if (board[r][c] === 0) {
                    var nums = this.shuffleArray([1,2,3,4,5,6,7,8,9]);
                    for (var i = 0; i < nums.length; i++) {
                        var n = nums[i];
                        if (this.isValid(board, r, c, n)) {
                            board[r][c] = n;
                            if (this.solveBoard(board)) return true;
                            board[r][c] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    },

    shuffleArray: function(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
        return arr;
    },

    isValid: function(board, row, col, num) {
        for (var i = 0; i < 9; i++) {
            if (board[row][i] === num) return false;
            if (board[i][col] === num) return false;
        }
        var boxRow = Math.floor(row / 3) * 3;
        var boxCol = Math.floor(col / 3) * 3;
        for (var r = boxRow; r < boxRow + 3; r++) {
            for (var c = boxCol; c < boxCol + 3; c++) {
                if (board[r][c] === num) return false;
            }
        }
        return true;
    },

    render: function() {
        var board = document.getElementById('boardSudoku');
        board.innerHTML = '';
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                var cell = document.createElement('div');
                cell.className = 'sudoku-cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                if (this.board[r][c] !== 0) {
                    cell.textContent = this.board[r][c];
                    if (this.given[r][c]) {
                        cell.classList.add('given');
                    } else {
                        cell.classList.add('user');
                    }
                }
                
                cell.addEventListener('click', function() {
                    var row = parseInt(this.dataset.row);
                    var col = parseInt(this.dataset.col);
                    SudokuGame.selectCell(row, col);
                });
                
                board.appendChild(cell);
            }
        }
    },

    selectCell: function(row, col) {
        if (this.isSolved) return;
        if (this.given[row][col]) return;
        
        this.selectedCell = { row: row, col: col };
        this.render();
        this.highlightRelated(row, col);
        
        if (this.selectedNumber) {
            this.placeNumber(row, col, this.selectedNumber);
        }
    },

    highlightRelated: function(row, col) {
        var cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach(function(cell) {
            var r = parseInt(cell.dataset.row);
            var c = parseInt(cell.dataset.col);
            cell.classList.remove('highlight', 'selected');
            if (r === row && c === col) {
                cell.classList.add('selected');
            } else if (r === row || c === col || 
                       (Math.floor(r/3) === Math.floor(row/3) && Math.floor(c/3) === Math.floor(col/3))) {
                cell.classList.add('highlight');
            }
        });
    },

    clearHighlights: function() {
        document.querySelectorAll('.sudoku-cell').forEach(function(cell) {
            cell.classList.remove('highlight', 'selected', 'error', 'solved');
        });
    },

    selectNumber: function(num) {
        this.selectedNumber = num;
        document.querySelectorAll('.sudoku-numbers button').forEach(function(btn) {
            btn.classList.remove('selected');
            if (parseInt(btn.textContent) === num) {
                btn.classList.add('selected');
            }
        });
        if (this.selectedCell) {
            this.placeNumber(this.selectedCell.row, this.selectedCell.col, num);
        }
    },

    placeNumber: function(row, col, num) {
        if (this.isSolved) return;
        if (this.given[row][col]) return;
        
        if (num === this.solution[row][col]) {
            this.board[row][col] = num;
            this.render();
            this.highlightRelated(row, col);
            if (this.checkWin()) {
                this.isSolved = true;
                document.getElementById('sudokuVictory').style.display = 'flex';
            }
        } else {
            this.mistakes++;
            document.getElementById('sudokuMistakes').textContent = this.mistakes + '/' + this.maxMistakes;
            
            var cells = document.querySelectorAll('.sudoku-cell');
            var idx = row * 9 + col;
            if (cells[idx]) {
                cells[idx].classList.add('error');
                setTimeout(function() {
                    cells[idx].classList.remove('error');
                }, 400);
            }
            
            if (this.mistakes >= this.maxMistakes) {
                for (var r = 0; r < 9; r++) {
                    for (var c = 0; c < 9; c++) {
                        if (!this.given[r][c] && this.board[r][c] === 0) {
                            this.board[r][c] = this.solution[r][c];
                        }
                    }
                }
                this.render();
                this.clearHighlights();
                var boardEl = document.getElementById('boardSudoku');
                var overlay = document.createElement('div');
                overlay.className = 'game-over-message';
                overlay.style.position = 'absolute';
                overlay.style.top = '0';
                overlay.style.left = '0';
                overlay.style.right = '0';
                overlay.style.bottom = '0';
                overlay.style.background = 'rgba(0,0,0,0.7)';
                overlay.style.display = 'flex';
                overlay.style.flexDirection = 'column';
                overlay.style.alignItems = 'center';
                overlay.style.justifyContent = 'center';
                overlay.style.borderRadius = '8px';
                overlay.innerHTML = '<span style="color:white;font-size:1.4rem;font-weight:800;">💔 Game Over</span><span style="color:#ffaaaa;font-size:0.9rem;margin-bottom:12px;">Too many mistakes!</span><button onclick="newSudoku()" style="padding:10px 28px;border:none;border-radius:10px;background:var(--primary-purple);color:white;font-weight:700;cursor:pointer;">Try Again</button>';
                boardEl.style.position = 'relative';
                boardEl.appendChild(overlay);
                
                setTimeout(function() {
                    var overlayEl = boardEl.querySelector('.game-over-message');
                    if (overlayEl) overlayEl.remove();
                }, 5000);
            }
        }
    },

    checkWin: function() {
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                if (this.board[r][c] !== this.solution[r][c]) return false;
            }
        }
        return true;
    },

    solve: function() {
        if (this.isSolved) return;
        for (var r = 0; r < 9; r++) {
            for (var c = 0; c < 9; c++) {
                if (!this.given[r][c]) {
                    this.board[r][c] = this.solution[r][c];
                }
            }
        }
        this.render();
        this.clearHighlights();
        this.isSolved = true;
        document.getElementById('sudokuVictory').style.display = 'flex';
    },

    erase: function() {
        if (!this.selectedCell || this.isSolved) return;
        var row = this.selectedCell.row;
        var col = this.selectedCell.col;
        if (!this.given[row][col] && this.board[row][col] !== 0) {
            this.board[row][col] = 0;
            this.render();
            this.highlightRelated(row, col);
        }
    }
};

// ============================================
// Block Blast Game - FIXED placement & NO start screen
// ============================================
var BlockBlast = {
    // Grid
    gridSize: 10,
    grid: [],
    
    // Game state
    score: 0,
    bestScore: parseInt(localStorage.getItem('pomodoro_blockblast_best')) || 0,
    gameStarted: true,
    gameOver: false,
    gamePaused: false,
    
    // Pieces
    currentPieces: [],
    selectedPieceIndex: null,
    hoverX: null,
    hoverY: null,
    
    // UI Elements
    gridContainer: null,
    piecesContainer: null,
    gameOverScreen: null,
    
    // Animation
    animating: false,
    clearAnimations: [],
    scorePopups: [],
    
    // Touch support
    touchStartX: null,
    touchStartY: null,
    touchPieceIndex: null,
    
    init: function() {
        this.gridContainer = document.getElementById('blastGrid');
        this.piecesContainer = document.getElementById('blastPieces');
        this.bestScore = parseInt(localStorage.getItem('pomodoro_blockblast_best')) || 0;
        document.getElementById('blastBestScore').textContent = this.bestScore;
        
        // Start immediately - no start screen
        this.gameStarted = true;
        this.gamePaused = false;
        this.gameOver = false;
        this.score = 0;
        this.clearAnimations = [];
        this.scorePopups = [];
        document.getElementById('blastScore').textContent = '0';
        document.getElementById('blastGameOver').style.display = 'none';
        this.initGame();
        this.draw();
        this.setupEvents();
    },
    
    // ===== GAME INIT =====
    initGame: function() {
        this.grid = Array.from({ length: this.gridSize }, function() {
            return Array(this.gridSize).fill(0);
        }.bind(this));
        
        this.currentPieces = [];
        this.selectedPieceIndex = null;
        this.hoverX = null;
        this.hoverY = null;
        
        this.generatePieces();
    },
    
    // ===== PIECE GENERATION =====
    generatePieces: function() {
        this.currentPieces = [];
        var pieceTypes = this.getRandomPieceTypes();
        
        for (var i = 0; i < 3; i++) {
            var piece = this.createPiece(pieceTypes[i]);
            this.currentPieces.push(piece);
        }
        
        this.selectedPieceIndex = null;
        this.renderPieces();
    },
    
    getRandomPieceTypes: function() {
        var allTypes = [
            // Single blocks
            { shape: [[1]], size: 1 },
            // 2-block pieces
            { shape: [[1, 1]], size: 2 },
            { shape: [[1], [1]], size: 2 },
            // 3-block pieces
            { shape: [[1, 1, 1]], size: 3 },
            { shape: [[1], [1], [1]], size: 3 },
            { shape: [[1, 1], [1, 0]], size: 3 },
            { shape: [[1, 0], [1, 1]], size: 3 },
            { shape: [[1, 1], [0, 1]], size: 3 },
            { shape: [[0, 1], [1, 1]], size: 3 },
            // 4-block pieces
            { shape: [[1, 1, 1, 1]], size: 4 },
            { shape: [[1], [1], [1], [1]], size: 4 },
            { shape: [[1, 1], [1, 1]], size: 4 },
            { shape: [[1, 1, 1], [1, 0, 0]], size: 4 },
            { shape: [[1, 1, 1], [0, 0, 1]], size: 4 },
            { shape: [[1, 1, 1], [0, 1, 0]], size: 4 },
            { shape: [[1, 1, 0], [0, 1, 1]], size: 4 },
            { shape: [[0, 1, 1], [1, 1, 0]], size: 4 },
            // 5-block pieces
            { shape: [[1, 1, 1], [1, 0, 1]], size: 5 },
            { shape: [[1, 1, 1], [1, 1, 0]], size: 5 },
            { shape: [[1, 1, 1], [0, 1, 1]], size: 5 },
            { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 1]], size: 5 },
            { shape: [[0, 1, 0], [1, 1, 1], [0, 1, 0]], size: 5 }
        ];
        
        var types = [];
        for (var i = 0; i < 3; i++) {
            var idx = Math.floor(Math.random() * allTypes.length);
            types.push(JSON.parse(JSON.stringify(allTypes[idx])));
        }
        return types;
    },
    
    createPiece: function(type) {
        var shape = type.shape;
        var colors = ['#dda0dd', '#fbaed2', '#87cefa', '#ffffe0', '#b5e6b5', '#ffb088'];
        var color = colors[Math.floor(Math.random() * colors.length)];
        
        return {
            shape: shape,
            color: color,
            rows: shape.length,
            cols: shape[0].length,
            blocks: this.countBlocks(shape)
        };
    },
    
    countBlocks: function(shape) {
        var count = 0;
        for (var r = 0; r < shape.length; r++) {
            for (var c = 0; c < shape[r].length; c++) {
                if (shape[r][c] === 1) count++;
            }
        }
        return count;
    },
    
    // ===== RENDER =====
    draw: function() {
        this.renderGrid();
        this.renderPieces();
        this.updateScore();
        this.updateBestScore();
    },
    
    renderGrid: function() {
        var container = this.gridContainer;
        if (!container) return;
        
        container.innerHTML = '';
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(' + this.gridSize + ', 1fr)';
        container.style.gap = '3px';
        container.style.width = '400px';
        container.style.height = '400px';
        container.style.background = '#eef0f8';
        container.style.borderRadius = '12px';
        container.style.padding = '6px';
        container.style.position = 'relative';
        
        for (var r = 0; r < this.gridSize; r++) {
            for (var c = 0; c < this.gridSize; c++) {
                var cell = document.createElement('div');
                cell.className = 'blast-cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                var value = this.grid[r][c];
                if (value > 0) {
                    cell.style.background = this.getColorForValue(value);
                    cell.style.borderRadius = '4px';
                    cell.style.boxShadow = 'inset 0 -2px 4px rgba(0,0,0,0.1)';
                    cell.style.transition = 'all 0.15s ease';
                } else {
                    cell.style.background = 'rgba(255,255,255,0.5)';
                    cell.style.borderRadius = '4px';
                    cell.style.border = '1px solid rgba(0,0,0,0.05)';
                }
                
                // Highlight hover - FIXED: check placement correctly
                if (this.hoverX !== null && this.hoverY !== null && 
                    this.selectedPieceIndex !== null && !this.gameOver) {
                    var piece = this.currentPieces[this.selectedPieceIndex];
                    if (piece) {
                        var canPlace = this.canPlace(piece, this.hoverX, this.hoverY);
                        var shape = piece.shape;
                        var shapeR = r - this.hoverX;
                        var shapeC = c - this.hoverY;
                        if (shapeR >= 0 && shapeR < shape.length && 
                            shapeC >= 0 && shapeC < shape[0].length &&
                            shape[shapeR][shapeC] === 1 && this.grid[r][c] === 0) {
                            cell.style.background = canPlace ? 'rgba(99, 91, 255, 0.3)' : 'rgba(255, 74, 74, 0.3)';
                            cell.style.border = canPlace ? '2px solid var(--primary-purple)' : '2px solid #ff4a4a';
                        }
                    }
                }
                
                container.appendChild(cell);
            }
        }
    },
    
    renderPieces: function() {
        var container = this.piecesContainer;
        if (!container) return;
        
        container.innerHTML = '';
        container.style.display = 'flex';
        container.style.gap = '16px';
        container.style.justifyContent = 'center';
        container.style.alignItems = 'center';
        container.style.padding = '12px';
        container.style.minHeight = '100px';
        container.style.background = 'var(--bg-app)';
        container.style.borderRadius = '12px';
        container.style.border = '2px solid var(--border-color)';
        
        for (var i = 0; i < this.currentPieces.length; i++) {
            var piece = this.currentPieces[i];
            var wrapper = document.createElement('div');
            wrapper.className = 'blast-piece-wrapper';
            wrapper.style.cssText = `
                display: inline-block;
                padding: 8px;
                border-radius: 8px;
                background: white;
                border: 3px solid ${this.selectedPieceIndex === i ? 'var(--primary-purple)' : 'transparent'};
                cursor: ${this.gameOver ? 'default' : 'grab'};
                transition: all 0.2s ease;
                box-shadow: 0 2px 8px rgba(0,0,0,0.06);
                opacity: ${this.gameOver ? 0.5 : 1};
            `;
            wrapper.dataset.index = i;
            
            var inner = document.createElement('div');
            inner.style.cssText = `
                display: grid;
                grid-template-columns: repeat(${piece.cols}, 30px);
                grid-template-rows: repeat(${piece.rows}, 30px);
                gap: 2px;
            `;
            
            for (var r = 0; r < piece.rows; r++) {
                for (var c = 0; c < piece.cols; c++) {
                    var block = document.createElement('div');
                    if (piece.shape[r][c] === 1) {
                        block.style.background = piece.color;
                        block.style.borderRadius = '4px';
                        block.style.boxShadow = 'inset 0 -2px 4px rgba(0,0,0,0.1)';
                    } else {
                        block.style.background = 'transparent';
                    }
                    inner.appendChild(block);
                }
            }
            
            wrapper.appendChild(inner);
            
            // Click to select
            if (!this.gameOver) {
                wrapper.addEventListener('click', function(index) {
                    return function() {
                        BlockBlast.selectPiece(index);
                    };
                }(i));
                
                // Drag start
                wrapper.addEventListener('mousedown', function(index) {
                    return function(e) {
                        e.preventDefault();
                        BlockBlast.selectPiece(index);
                        BlockBlast.startDrag(index, e);
                    };
                }(i));
            }
            
            container.appendChild(wrapper);
        }
    },
    
    updateScore: function() {
        document.getElementById('blastScore').textContent = this.score;
    },
    
    updateBestScore: function() {
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('pomodoro_blockblast_best', this.bestScore);
        }
        document.getElementById('blastBestScore').textContent = this.bestScore;
    },
    
    getColorForValue: function(value) {
        var colors = {
            1: '#dda0dd',
            2: '#fbaed2',
            3: '#87cefa',
            4: '#ffffe0',
            5: '#b5e6b5',
            6: '#ffb088',
            7: '#d4a574',
            8: '#e8a0b0',
            9: '#c4a882'
        };
        return colors[value] || '#dda0dd';
    },
    
    // ===== PIECE SELECTION =====
    selectPiece: function(index) {
        if (this.gameOver || this.animating) return;
        if (this.selectedPieceIndex === index) {
            this.selectedPieceIndex = null;
            this.hoverX = null;
            this.hoverY = null;
        } else {
            this.selectedPieceIndex = index;
        }
        this.draw();
    },
    
    // ===== DRAG AND DROP =====
    startDrag: function(index, e) {
        if (this.gameOver || this.animating) return;
        this.selectedPieceIndex = index;
        this.draw();
        
        var self = this;
        
        function onMove(e) {
            e.preventDefault();
            var rect = self.gridContainer.getBoundingClientRect();
            var clientX = e.clientX || (e.touches && e.touches[0].clientX);
            var clientY = e.clientY || (e.touches && e.touches[0].clientY);
            
            if (clientX === undefined) return;
            
            var scaleX = self.gridContainer.offsetWidth / rect.width;
            var scaleY = self.gridContainer.offsetHeight / rect.height;
            
            var x = (clientX - rect.left) * scaleX;
            var y = (clientY - rect.top) * scaleY;
            
            var cellSize = (self.gridContainer.offsetWidth - 12) / self.gridSize;
            var col = Math.floor(x / cellSize);
            var row = Math.floor(y / cellSize);
            
            if (row >= 0 && row < self.gridSize && col >= 0 && col < self.gridSize) {
                self.hoverX = row;
                self.hoverY = col;
                self.draw();
            } else {
                self.hoverX = null;
                self.hoverY = null;
                self.draw();
            }
        }
        
        function onEnd(e) {
            if (self.hoverX !== null && self.hoverY !== null && self.selectedPieceIndex !== null) {
                self.placePiece(self.selectedPieceIndex, self.hoverX, self.hoverY);
            } else {
                self.hoverX = null;
                self.hoverY = null;
                self.draw();
            }
            
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onEnd);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onEnd);
        }
        
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onEnd);
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onEnd);
    },
    
    // ===== PLACEMENT LOGIC - FIXED =====
    canPlace: function(piece, row, col) {
        var shape = piece.shape;
        for (var r = 0; r < shape.length; r++) {
            for (var c = 0; c < shape[r].length; c++) {
                if (shape[r][c] === 1) {
                    var gridR = row + r;
                    var gridC = col + c;
                    // Check bounds
                    if (gridR >= this.gridSize || gridC >= this.gridSize) return false;
                    // Check if cell is already occupied
                    if (this.grid[gridR][gridC] !== 0) return false;
                }
            }
        }
        return true;
    },
    
    placePiece: function(index, row, col) {
        if (this.gameOver || this.animating) return;
        
        var piece = this.currentPieces[index];
        if (!piece) return;
        
        // Check if placement is valid
        if (!this.canPlace(piece, row, col)) {
            // Just deselect if invalid
            this.selectedPieceIndex = null;
            this.hoverX = null;
            this.hoverY = null;
            this.draw();
            return;
        }
        
        this.animating = true;
        
        // Place the piece
        var shape = piece.shape;
        for (var r = 0; r < shape.length; r++) {
            for (var c = 0; c < shape[r].length; c++) {
                if (shape[r][c] === 1) {
                    var gridR = row + r;
                    var gridC = col + c;
                    this.grid[gridR][gridC] = 1;
                }
            }
        }
        
        // Add placement score
        var blockCount = piece.blocks;
        this.score += blockCount * 2;
        
        // Remove the piece
        this.currentPieces.splice(index, 1);
        this.selectedPieceIndex = null;
        this.hoverX = null;
        this.hoverY = null;
        
        // Check for clears
        var cleared = this.checkClears();
        
        if (cleared > 0) {
            // Combo bonus
            if (cleared > 1) {
                this.score += cleared * 10;
                this.addScorePopup('🔥 Combo x' + cleared + '! +' + (cleared * 10), this.gridContainer.offsetWidth/2, 80);
            }
            this.addScorePopup('✨ +' + (cleared * 5) + ' clear bonus!', this.gridContainer.offsetWidth/2, 120);
        }
        
        this.updateScore();
        this.updateBestScore();
        this.draw();
        
        // Generate new pieces
        var self = this;
        setTimeout(function() {
            if (self.currentPieces.length === 0) {
                self.generatePieces();
            }
            self.animating = false;
            self.draw();
            
            // Check game over
            if (self.isGameOver()) {
                self.endGame();
            }
        }, 300);
    },
    
    checkClears: function() {
        var clearedRows = [];
        var clearedCols = [];
        
        // Check rows
        for (var r = 0; r < this.gridSize; r++) {
            var full = true;
            for (var c = 0; c < this.gridSize; c++) {
                if (this.grid[r][c] === 0) {
                    full = false;
                    break;
                }
            }
            if (full) {
                clearedRows.push(r);
            }
        }
        
        // Check columns
        for (var c = 0; c < this.gridSize; c++) {
            var full = true;
            for (var r = 0; r < this.gridSize; r++) {
                if (this.grid[r][c] === 0) {
                    full = false;
                    break;
                }
            }
            if (full) {
                clearedCols.push(c);
            }
        }
        
        var totalCleared = clearedRows.length + clearedCols.length;
        if (totalCleared === 0) return 0;
        
        // Animate clears
        this.animateClears(clearedRows, clearedCols);
        
        // Clear rows
        for (var i = 0; i < clearedRows.length; i++) {
            var r = clearedRows[i];
            for (var c = 0; c < this.gridSize; c++) {
                this.grid[r][c] = 0;
            }
        }
        
        // Clear columns
        for (var i = 0; i < clearedCols.length; i++) {
            var c = clearedCols[i];
            for (var r = 0; r < this.gridSize; r++) {
                this.grid[r][c] = 0;
            }
        }
        
        // Score for clears
        this.score += totalCleared * 5;
        this.updateScore();
        
        return totalCleared;
    },
    
    animateClears: function(rows, cols) {
        var cells = this.gridContainer.querySelectorAll('.blast-cell');
        var self = this;
        
        // Highlight clearing cells
        cells.forEach(function(cell) {
            var r = parseInt(cell.dataset.row);
            var c = parseInt(cell.dataset.col);
            
            if (rows.indexOf(r) !== -1 || cols.indexOf(c) !== -1) {
                cell.style.transition = 'all 0.3s ease';
                cell.style.background = '#25c960';
                cell.style.transform = 'scale(1.1)';
                cell.style.boxShadow = '0 0 20px rgba(37, 201, 96, 0.5)';
            }
        });
        
        // Reset after animation
        setTimeout(function() {
            self.draw();
        }, 400);
    },
    
    addScorePopup: function(text, x, y) {
        var container = this.gridContainer;
        var el = document.createElement('div');
        el.style.cssText = `
            position: absolute;
            left: ${x - 80}px;
            top: ${y}px;
            font-size: 1rem;
            font-weight: 800;
            color: #25c960;
            pointer-events: none;
            z-index: 10;
            animation: floatUp 0.8s ease forwards;
        `;
        el.textContent = text;
        container.appendChild(el);
        
        setTimeout(function() {
            el.remove();
        }, 800);
    },
    
    isGameOver: function() {
        if (this.currentPieces.length === 0) return false;
        
        for (var i = 0; i < this.currentPieces.length; i++) {
            var piece = this.currentPieces[i];
            for (var r = 0; r <= this.gridSize - piece.rows; r++) {
                for (var c = 0; c <= this.gridSize - piece.cols; c++) {
                    if (this.canPlace(piece, r, c)) {
                        return false;
                    }
                }
            }
        }
        return true;
    },
    
    endGame: function() {
        this.gameOver = true;
        this.animating = false;
        document.getElementById('blastGameOver').style.display = 'flex';
        this.updateBestScore();
        this.draw();
    },
    
    resetGame: function() {
        if (this.gameStarted && !this.gameOver) {
            this.gameOver = true;
        }
        this.initGame();
        this.score = 0;
        this.gameOver = false;
        this.animating = false;
        this.selectedPieceIndex = null;
        this.hoverX = null;
        this.hoverY = null;
        document.getElementById('blastScore').textContent = '0';
        document.getElementById('blastGameOver').style.display = 'none';
        this.updateBestScore();
        this.draw();
    },
    
    // ===== EVENTS =====
    setupEvents: function() {
        var self = this;
        // Keyboard for piece selection
        document.addEventListener('keydown', function(e) {
            if (document.getElementById('game-blast').style.display === 'none') return;
            if (self.gameOver || self.animating) return;
            
            if (e.key === '1') self.selectPiece(0);
            else if (e.key === '2') self.selectPiece(1);
            else if (e.key === '3') self.selectPiece(2);
            else if (e.key === 'Escape') {
                self.selectedPieceIndex = null;
                self.hoverX = null;
                self.hoverY = null;
                self.draw();
            }
        });
    },
    
    // ===== PAUSE FOR BREAK END =====
    pauseGame: function(callback) {
        if (!this.gameStarted || this.gameOver) {
            if (callback) callback();
            return;
        }
        
        this.gamePaused = true;
        this.animating = false;
        this.draw();
        this.showBreakEndPopup(callback);
    },
    
    showBreakEndPopup: function(callback) {
        var existing = document.querySelector('.blast-break-end-popup');
        if (existing) existing.remove();
        
        var wrapper = document.querySelector('.blast-wrapper');
        if (!wrapper) {
            if (callback) callback();
            return;
        }
        
        var overlay = document.createElement('div');
        overlay.className = 'blast-break-end-popup';
        overlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.75);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border-radius: 16px;
            z-index: 30;
        `;
        
        overlay.innerHTML = `
            <div style="text-align: center; color: white; padding: 20px;">
                <div style="font-size: 3.5rem; margin-bottom: 8px;">⏰</div>
                <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 8px; color: white;">Break Time Is Over!</h2>
                <p style="font-size: 1rem; opacity: 0.85; margin-bottom: 20px;">
                    Time to get back to focusing.
                </p>
                <button id="blastBreakEndBtn" style="
                    padding: 14px 48px;
                    border: none;
                    border-radius: 14px;
                    background: var(--primary-purple, #635bff);
                    color: white;
                    font-weight: 800;
                    font-size: 1.1rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    box-shadow: 0 4px 20px rgba(99, 91, 255, 0.4);
                ">OK</button>
            </div>
        `;
        
        wrapper.appendChild(overlay);
        
        var btn = document.getElementById('blastBreakEndBtn');
        if (btn) {
            btn.addEventListener('click', function() {
                overlay.remove();
                if (callback) callback();
            });
        }
    }
};

// ============================================
// Games Modal Controller
// ============================================
var currentGame = '2048';

function openGamesModal() {
    document.getElementById('gamesModal').classList.add('show');
    switchGame(currentGame);
}

function closeGamesModal() {
    document.getElementById('gamesModal').classList.remove('show');
    if (BlockBlast.animationId) {
        cancelAnimationFrame(BlockBlast.animationId);
        BlockBlast.animationId = null;
    }
}

function switchGame(game) {
    currentGame = game;
    
    document.querySelectorAll('.game-tab').forEach(function(tab) {
        tab.classList.toggle('active', tab.dataset.game === game);
    });
    
    document.querySelectorAll('.game-panel').forEach(function(panel) {
        panel.classList.toggle('active', panel.id === 'game-' + game);
    });
    
    if (game === '2048') {
        if (!Game2048.grid || Game2048.grid.length === 0) {
            Game2048.init();
        } else {
            Game2048.render();
        }
    } else if (game === 'sudoku') {
        SudokuGame.init();
    } else if (game === 'blast') {
        if (!BlockBlast.grid || BlockBlast.grid.length === 0) {
            BlockBlast.init();
        } else {
            BlockBlast.draw();
            // No start screen - game is always ready
        }
    }
}

// ============================================
// Global Functions
// ============================================

function reset2048() {
    Game2048.reset();
}

function newSudoku() {
    SudokuGame.newGame();
}

function solveSudoku() {
    SudokuGame.solve();
}

function sudokuSelectNumber(num) {
    SudokuGame.selectNumber(num);
}

function sudokuErase() {
    SudokuGame.erase();
}

function resetBlast() {
    BlockBlast.resetGame();
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('gamesModal')) {
        Game2048.init();
        SudokuGame.init();
        BlockBlast.init();
    }
});

// Add floatUp animation
var style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-60px) scale(1.3); }
    }
`;
document.head.appendChild(style);

// ============================================
// Timer Integration - Show button on ALL breaks
// ============================================
(function() {
    var originalSwitchMode = Timer.switchMode;
    Timer.switchMode = function(mode) {
        originalSwitchMode.call(Timer, mode);
        var container = document.getElementById('breakGamesContainer');
        if (container) {
            if (mode === 'pomodoro') {
                container.style.display = 'none';
            } else {
                container.style.display = 'block';
            }
        }
    };
    
    var originalTimerComplete = Timer.timerComplete;
    Timer.timerComplete = function() {
        originalTimerComplete.call(Timer);
        var container = document.getElementById('breakGamesContainer');
        if (container) {
            container.style.display = 'block';
        }
    };
})();

// ============================================
// Timer Integration - Break end detection - FIXED
// ============================================
(function() {
    var originalDismissPopup = Timer.dismissPopup;
    Timer.dismissPopup = function() {
        var blastPanel = document.getElementById('game-blast');
        var isBlastActive = blastPanel && blastPanel.classList.contains('active');
        
        // Check if any game panel is active
        var activeGame = null;
        var gamePanels = document.querySelectorAll('.game-panel.active');
        gamePanels.forEach(function(panel) {
            if (panel.id === 'game-blast') activeGame = 'blast';
            else if (panel.id === 'game-2048') activeGame = '2048';
            else if (panel.id === 'game-sudoku') activeGame = 'sudoku';
        });
        
        // Only pause Block Blast if it's active and running
        if (isBlastActive && BlockBlast.gameStarted && !BlockBlast.gameOver) {
            BlockBlast.pauseGame(function() {
                closeGamesModal();
                // Call original after game is paused
                originalDismissPopup.call(Timer);
            });
        } else {
            // Call original immediately for other games or when Block Blast isn't active
            originalDismissPopup.call(Timer);
        }
    };
})();

window.BlockBlast = BlockBlast;