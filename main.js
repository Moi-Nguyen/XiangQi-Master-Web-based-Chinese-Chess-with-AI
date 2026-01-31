/**
 * ========================================
 * MAIN.JS - Entry Point & Game Controller
 * ========================================
 * Điều khiển game, render bàn cờ và xử lý tương tác
 */

import { Board } from './board.js';
import { PieceColor } from './piece.js';
import { XiangqiRules } from './rules.js';
import { MinimaxAI } from './ai/minimax.js';

/**
 * Class chính điều khiển game
 */
class XiangqiGame {
    constructor() {
        // Canvas và context
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        
        // Kích thước
        this.CELL_SIZE = 60;
        this.MARGIN = 40;
        this.canvas.width = this.CELL_SIZE * 8 + this.MARGIN * 2;
        this.canvas.height = this.CELL_SIZE * 9 + this.MARGIN * 2;
        
        // Board logic
        this.board = new Board();
        this.rules = new XiangqiRules(this.board);
        
        // AI
        this.ai = new MinimaxAI(3);
        
        // UI Elements
        this.turnIndicator = document.getElementById('turnIndicator');
        this.checkStatus = document.getElementById('checkStatus');
        this.moveCount = document.getElementById('moveCount');
        this.gameTime = document.getElementById('gameTime');
        
        // Game state
        this.validMoves = [];
        this.gameMode = 'pvp'; // 'pvp' hoặc 'pva'
        this.aiLevel = 3;
        this.gameStartTime = null;
        this.gameTimer = null;
        
        // Khởi tạo
        this.init();
    }

    /**
     * Khởi tạo game
     */
    init() {
        this.setupEventListeners();
        this.setupTheme();
        this.startGameTimer();
        this.render();
        this.updateUI();
    }

    /**
     * Thiết lập event listeners
     */
    setupEventListeners() {
        // Canvas click
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Game mode
        document.getElementById('gameMode').addEventListener('change', (e) => {
            this.gameMode = e.target.value;
            document.getElementById('aiSettings').style.display = 
                this.gameMode === 'pva' ? 'block' : 'none';
        });
        
        // AI Level
        document.getElementById('aiLevel').addEventListener('change', (e) => {
            this.aiLevel = parseInt(e.target.value);
            this.ai.setDifficulty(this.aiLevel);
        });
        
        // New Game
        document.getElementById('newGame').addEventListener('click', () => {
            this.newGame();
        });
        
        // Undo
        document.getElementById('undoMove').addEventListener('click', () => {
            this.undoMove();
        });
        
        // Redo
        document.getElementById('redoMove').addEventListener('click', () => {
            this.redoMove();
        });
        
        // Hint
        document.getElementById('hintMove').addEventListener('click', () => {
            this.showHint();
        });
        
        // Save Game
        document.getElementById('saveGame').addEventListener('click', () => {
            this.saveGame();
        });
        
        // Load Game
        document.getElementById('loadGame').addEventListener('click', () => {
            this.loadGame();
        });
    }

    /**
     * Xử lý click trên canvas
     */
    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Chuyển đổi tọa độ pixel sang vị trí bàn cờ
        const col = Math.round((x - this.MARGIN) / this.CELL_SIZE);
        const row = Math.round((y - this.MARGIN) / this.CELL_SIZE);
        
        if (!this.board.isValidPosition(row, col)) {
            return;
        }
        
        this.handleSquareClick(row, col);
    }

    /**
     * Xử lý click vào ô cờ
     */
    handleSquareClick(row, col) {
        const clickedPiece = this.board.getPieceAt(row, col);
        
        // Nếu đã chọn quân
        if (this.board.selectedPiece) {
            // Click vào chính quân đó -> bỏ chọn
            if (clickedPiece === this.board.selectedPiece) {
                this.board.deselectPiece();
                this.validMoves = [];
            }
            // Click vào quân cùng màu khác -> chọn quân mới
            else if (clickedPiece && clickedPiece.color === this.board.currentTurn) {
                this.board.selectPiece(row, col);
                this.validMoves = this.rules.getValidMoves(this.board.selectedPiece);
            }
            // Click vào ô trống hoặc quân địch -> thử di chuyển
            else {
                this.attemptMove(this.board.selectedPiece, row, col);
            }
        }
        // Chưa chọn quân -> thử chọn
        else {
            if (this.board.selectPiece(row, col)) {
                this.validMoves = this.rules.getValidMoves(this.board.selectedPiece);
            }
        }
        
        this.render();
        this.updateUI();
    }

    /**
     * Thử thực hiện nước đi
     */
    attemptMove(piece, toRow, toCol) {
        // Kiểm tra nước đi có hợp lệ không
        if (!this.rules.isValidMove(piece, toRow, toCol)) {
            console.log('❌ Nước đi không hợp lệ!');
            return;
        }
        
        // Thực hiện nước đi
        const move = this.board.makeMove(piece, toRow, toCol);
        this.board.deselectPiece();
        this.validMoves = [];
        
        console.log(`✅ Đã di chuyển: ${piece.getCharacter()} từ (${move.from.row},${move.from.col}) đến (${toRow},${toCol})`);
        
        // Kiểm tra trạng thái game
        this.checkGameState();
        
        // AI turn nếu đang chơi với AI
        if (this.gameMode === 'pva' && this.board.currentTurn === PieceColor.BLACK) {
            setTimeout(() => this.makeAIMove(), 500);
        }
    }

    /**
     * Render bàn cờ
     */
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawBoard();
        this.drawCoordinates();
        this.drawHighlights();
        this.drawPieces();
    }

    /**
     * Vẽ bàn cờ
     */
    drawBoard() {
        const ctx = this.ctx;
        
        // Background
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--board-bg');
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Line color
        ctx.strokeStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--board-line');
        ctx.lineWidth = 2;
        
        // Vẽ các đường ngang
        for (let row = 0; row < this.board.ROWS; row++) {
            const y = this.MARGIN + row * this.CELL_SIZE;
            ctx.beginPath();
            ctx.moveTo(this.MARGIN, y);
            ctx.lineTo(this.MARGIN + this.CELL_SIZE * 8, y);
            ctx.stroke();
        }
        
        // Vẽ các đường dọc
        for (let col = 0; col < this.board.COLS; col++) {
            const x = this.MARGIN + col * this.CELL_SIZE;
            
            // Các cột ngoài cùng chạy suốt
            if (col === 0 || col === 8) {
                ctx.beginPath();
                ctx.moveTo(x, this.MARGIN);
                ctx.lineTo(x, this.MARGIN + this.CELL_SIZE * 9);
                ctx.stroke();
            }
            // Các cột giữa chia làm 2 phần (vì có sông)
            else {
                // Phần dưới
                ctx.beginPath();
                ctx.moveTo(x, this.MARGIN);
                ctx.lineTo(x, this.MARGIN + this.CELL_SIZE * 4);
                ctx.stroke();
                
                // Phần trên
                ctx.beginPath();
                ctx.moveTo(x, this.MARGIN + this.CELL_SIZE * 5);
                ctx.lineTo(x, this.MARGIN + this.CELL_SIZE * 9);
                ctx.stroke();
            }
        }
        
        // Vẽ cung (palace) - đường chéo
        this.drawPalace(0, PieceColor.RED);
        this.drawPalace(7, PieceColor.BLACK);
        
        // Vẽ sông
        this.drawRiver();
    }

    /**
     * Vẽ cung (palace)
     */
    drawPalace(startRow, color) {
        const ctx = this.ctx;
        ctx.strokeStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--board-line');
        ctx.lineWidth = 2;
        
        const x1 = this.MARGIN + 3 * this.CELL_SIZE;
        const x2 = this.MARGIN + 5 * this.CELL_SIZE;
        const y1 = this.MARGIN + startRow * this.CELL_SIZE;
        const y2 = this.MARGIN + (startRow + 2) * this.CELL_SIZE;
        
        // Đường chéo \
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Đường chéo /
        ctx.beginPath();
        ctx.moveTo(x2, y1);
        ctx.lineTo(x1, y2);
        ctx.stroke();
    }

    /**
     * Vẽ sông
     */
    drawRiver() {
        const ctx = this.ctx;
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--board-river');
        ctx.globalAlpha = 0.3;
        
        const x = this.MARGIN;
        const y = this.MARGIN + 4 * this.CELL_SIZE;
        const width = this.CELL_SIZE * 8;
        const height = this.CELL_SIZE;
        
        ctx.fillRect(x, y, width, height);
        ctx.globalAlpha = 1.0;
        
        // Text "楚河" và "漢界"
        ctx.font = 'bold 20px Arial';
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--board-line');
        ctx.textAlign = 'center';
        ctx.fillText('楚河', this.MARGIN + this.CELL_SIZE * 2, this.MARGIN + 4.5 * this.CELL_SIZE + 7);
        ctx.fillText('漢界', this.MARGIN + this.CELL_SIZE * 6, this.MARGIN + 4.5 * this.CELL_SIZE + 7);
    }

    /**
     * Vẽ tọa độ
     */
    drawCoordinates() {
        const ctx = this.ctx;
        ctx.font = '12px Arial';
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--text-secondary');
        ctx.textAlign = 'center';
        
        // Số cột (0-8)
        for (let col = 0; col < this.board.COLS; col++) {
            const x = this.MARGIN + col * this.CELL_SIZE;
            ctx.fillText(col.toString(), x, this.MARGIN - 10);
            ctx.fillText(col.toString(), x, this.MARGIN + this.CELL_SIZE * 9 + 20);
        }
        
        // Số hàng (0-9)
        for (let row = 0; row < this.board.ROWS; row++) {
            const y = this.MARGIN + row * this.CELL_SIZE;
            ctx.fillText(row.toString(), this.MARGIN - 20, y + 5);
            ctx.fillText(row.toString(), this.MARGIN + this.CELL_SIZE * 8 + 20, y + 5);
        }
    }

    /**
     * Vẽ highlight (chọn quân, nước đi hợp lệ)
     */
    drawHighlights() {
        const ctx = this.ctx;
        
        // Highlight quân được chọn
        if (this.board.selectedPiece) {
            const piece = this.board.selectedPiece;
            const x = this.MARGIN + piece.col * this.CELL_SIZE;
            const y = this.MARGIN + piece.row * this.CELL_SIZE;
            
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--highlight-select');
            ctx.beginPath();
            ctx.arc(x, y, this.CELL_SIZE / 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Highlight valid moves
        if (this.validMoves.length > 0) {
            this.validMoves.forEach(move => {
                const x = this.MARGIN + move.col * this.CELL_SIZE;
                const y = this.MARGIN + move.row * this.CELL_SIZE;
                
                const targetPiece = this.board.getPieceAt(move.row, move.col);
                const isCapture = targetPiece && targetPiece.color !== this.board.selectedPiece.color;
                
                // Màu khác nhau cho nước đi thường và ăn quân
                ctx.fillStyle = isCapture ?
                    getComputedStyle(document.documentElement).getPropertyValue('--highlight-capture') :
                    getComputedStyle(document.documentElement).getPropertyValue('--highlight-valid');
                
                ctx.beginPath();
                if (isCapture) {
                    // Hình vuông cho ăn quân
                    ctx.fillRect(x - 10, y - 10, 20, 20);
                } else {
                    // Hình tròn nhỏ cho di chuyển
                    ctx.arc(x, y, 8, 0, Math.PI * 2);
                }
                ctx.fill();
            });
        }
        
        // Highlight chiếu tướng
        if (this.rules.isInCheck(this.board.currentTurn)) {
            const king = this.board.findKing(this.board.currentTurn);
            if (king) {
                const x = this.MARGIN + king.col * this.CELL_SIZE;
                const y = this.MARGIN + king.row * this.CELL_SIZE;
                
                ctx.strokeStyle = getComputedStyle(document.documentElement)
                    .getPropertyValue('--highlight-check');
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(x, y, this.CELL_SIZE / 2.3, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
    }

    /**
     * Vẽ quân cờ
     */
    drawPieces() {
        const ctx = this.ctx;
        const pieceRadius = this.CELL_SIZE * 0.4;
        
        this.board.pieces.forEach(piece => {
            const x = this.MARGIN + piece.col * this.CELL_SIZE;
            const y = this.MARGIN + piece.row * this.CELL_SIZE;
            
            // Vẽ hình tròn quân cờ
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--piece-bg');
            ctx.strokeStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--piece-border');
            ctx.lineWidth = 3;
            
            ctx.beginPath();
            ctx.arc(x, y, pieceRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Vẽ chữ Hán
            ctx.font = 'bold 24px SimSun, "Microsoft YaHei", serif';
            ctx.fillStyle = piece.color === PieceColor.RED ?
                getComputedStyle(document.documentElement).getPropertyValue('--piece-red') :
                getComputedStyle(document.documentElement).getPropertyValue('--piece-black');
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(piece.getCharacter(), x, y);
        });
    }

    /**
     * Cập nhật UI
     */
    updateUI() {
        // Turn indicator
        const turnText = this.board.currentTurn === PieceColor.RED ? 
            '🔴 Lượt: ĐỎ' : '⚫ Lượt: ĐEN';
        this.turnIndicator.innerHTML = `<span class="current-turn">${turnText}</span>`;
        this.turnIndicator.style.background = this.board.currentTurn === PieceColor.RED ?
            'linear-gradient(135deg, #c41e3a, #8b0000)' :
            'linear-gradient(135deg, #2c2c2c, #000000)';
        
        // Move count
        this.moveCount.textContent = this.board.moveHistory.length;
        
        // Check status
        if (this.rules.isInCheck(this.board.currentTurn)) {
            this.checkStatus.innerHTML = '⚠️ <strong>CHIẾU TƯỚNG!</strong>';
            this.checkStatus.style.color = '#ff4757';
        } else {
            this.checkStatus.textContent = '';
        }
    }
    
    /**
     * Kiểm tra trạng thái game (chiếu hết, hòa)
     */
    checkGameState() {
        const currentColor = this.board.currentTurn;
        
        // Kiểm tra chiếu hết
        if (this.rules.isCheckmate(currentColor)) {
            const winner = currentColor === PieceColor.RED ? 'ĐEN' : 'ĐỎ';
            setTimeout(() => {
                alert(`🏆 CHIẾU HẾT! ${winner} THẮNG!`);
                this.checkStatus.innerHTML = `🏆 <strong>${winner} THẮNG!</strong>`;
            }, 100);
            return;
        }
        
        // Kiểm tra hòa
        if (this.rules.isStalemate(currentColor)) {
            setTimeout(() => {
                alert('🤝 HÒA CỜ! Không còn nước đi hợp lệ.');
                this.checkStatus.innerHTML = '🤝 <strong>HÒA CỜ</strong>';
            }, 100);
            return;
        }
    }

    /**
     * Ván mới
     */
    newGame() {
        if (confirm('Bạn có chắc muốn bắt đầu ván mới?')) {
            this.board.initializeBoard();
            this.rules = new XiangqiRules(this.board);
            this.validMoves = [];
            this.gameStartTime = Date.now();
            this.render();
            this.updateUI();
            console.log('🎮 Bắt đầu ván mới!');
        }
    }

    /**
     * Hoàn tác
     */
    undoMove() {
        if (this.board.undoMove()) {
            // Nếu đang chơi với AI, undo 2 nước
            if (this.gameMode === 'pva' && this.board.currentTurn === PieceColor.RED) {
                this.board.undoMove();
            }
            this.validMoves = [];
            this.render();
            this.updateUI();
            console.log('↶ Đã hoàn tác');
        }
    }

    /**
     * Làm lại
     */
    redoMove() {
        if (this.board.redoMove()) {
            // Nếu đang chơi với AI, redo 2 nước
            if (this.gameMode === 'pva' && this.board.currentTurn === PieceColor.BLACK) {
                this.board.redoMove();
            }
            this.validMoves = [];
            this.render();
            this.updateUI();
            console.log('↷ Đã làm lại');
        }
    }

    /**
     * Gợi ý nước đi
     */
    showHint() {
        console.log('💡 Đang tính toán gợi ý...');
        
        // Sử dụng AI để tìm nước đi tốt nhất
        const bestMove = this.ai.findBestMove(this.board, this.board.currentTurn);
        
        if (!bestMove) {
            alert('❌ Không có nước đi hợp lệ!');
            return;
        }
        
        // Highlight gợi ý
        this.board.selectPiece(bestMove.piece.row, bestMove.piece.col);
        this.validMoves = [bestMove.move];
        this.render();
        
        const piece = bestMove.piece;
        console.log(`💡 Gợi ý: Di chuyển ${piece.getCharacter()} từ (${piece.row},${piece.col}) đến (${bestMove.move.row},${bestMove.move.col})`);
        console.log(`   Điểm đánh giá: ${bestMove.score}`);
    }
    
    /**
     * AI thực hiện nước đi
     */
    makeAIMove() {
        console.log('🤖 AI đang suy nghĩ...');
        
        // Disable interaction trong lúc AI suy nghĩ
        this.canvas.style.pointerEvents = 'none';
        
        setTimeout(() => {
            const bestMove = this.ai.findBestMove(this.board, PieceColor.BLACK);
            
            if (!bestMove) {
                console.log('❌ AI không có nước đi!');
                this.canvas.style.pointerEvents = 'auto';
                return;
            }
            
            // Thực hiện nước đi
            const piece = this.board.getPieceAt(bestMove.piece.row, bestMove.piece.col);
            if (piece) {
                this.board.makeMove(piece, bestMove.move.row, bestMove.move.col);
                console.log(`🤖 AI di chuyển: ${piece.getCharacter()} đến (${bestMove.move.row},${bestMove.move.col})`);
            }
            
            this.render();
            this.updateUI();
            this.checkGameState();
            
            // Re-enable interaction
            this.canvas.style.pointerEvents = 'auto';
        }, 100);
    }

    /**
     * Lưu ván cờ
     */
    saveGame() {
        try {
            const gameData = this.board.toJSON();
            localStorage.setItem('xiangqi_save', JSON.stringify(gameData));
            alert('✅ Đã lưu ván cờ thành công!');
        } catch (error) {
            alert('❌ Lỗi khi lưu ván cờ: ' + error.message);
        }
    }

    /**
     * Tải ván cờ
     */
    loadGame() {
        try {
            const saved = localStorage.getItem('xiangqi_save');
            if (!saved) {
                alert('❌ Không tìm thấy ván cờ đã lưu!');
                return;
            }
            
            const gameData = JSON.parse(saved);
            this.board = Board.fromJSON(gameData);
            this.rules = new XiangqiRules(this.board);
            this.validMoves = [];
            this.render();
            this.updateUI();
            alert('✅ Đã tải ván cờ thành công!');
        } catch (error) {
            alert('❌ Lỗi khi tải ván cờ: ' + error.message);
        }
    }

    /**
     * Thiết lập theme
     */
    setupTheme() {
        const savedTheme = localStorage.getItem('xiangqi_theme') || 'light';
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            document.querySelector('.theme-icon').textContent = '☀️';
        }
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        document.querySelector('.theme-icon').textContent = 
            newTheme === 'dark' ? '☀️' : '🌙';
        
        localStorage.setItem('xiangqi_theme', newTheme);
        
        // Re-render với theme mới
        this.render();
    }

    /**
     * Bắt đầu đồng hồ game
     */
    startGameTimer() {
        this.gameStartTime = Date.now();
        
        this.gameTimer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.gameStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            this.gameTime.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
}

// Khởi động game khi DOM loaded
document.addEventListener('DOMContentLoaded', () => {
    window.game = new XiangqiGame();
    console.log('🏮 Cờ Tướng - Xiangqi Master đã khởi động!');
    console.log('📊 Debug: Dùng window.game để truy cập game instance');
    console.log('📊 Debug: Dùng window.game.board.printBoard() để xem bàn cờ');
});
