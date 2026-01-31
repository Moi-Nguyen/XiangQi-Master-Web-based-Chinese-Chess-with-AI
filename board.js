/**
 * ========================================
 * BOARD.JS - Xiangqi Board Logic
 * ========================================
 * Quản lý bàn cờ, trạng thái game và logic cơ bản
 */

import { Piece, PieceColor, PieceType, createInitialPieces } from './piece.js';

/**
 * Class quản lý bàn cờ Xiangqi
 */
export class Board {
    constructor() {
        // Kích thước bàn cờ
        this.ROWS = 10;
        this.COLS = 9;
        
        // Ma trận lưu trạng thái bàn cờ (null = ô trống)
        this.grid = this.createEmptyGrid();
        
        // Danh sách tất cả quân cờ
        this.pieces = [];
        
        // Lượt chơi hiện tại
        this.currentTurn = PieceColor.RED; // Đỏ đi trước
        
        // Lịch sử nước đi (để undo/redo)
        this.moveHistory = [];
        this.moveHistoryIndex = -1;
        
        // Quân đang được chọn
        this.selectedPiece = null;
        
        // Trạng thái chiếu
        this.isInCheck = false;
        this.isCheckmate = false;
        this.isStalemate = false;
        
        // Khởi tạo bàn cờ
        this.initializeBoard();
    }

    /**
     * Tạo ma trận bàn cờ trống
     * @returns {Array<Array<Piece|null>>}
     */
    createEmptyGrid() {
        const grid = [];
        for (let row = 0; row < this.ROWS; row++) {
            grid[row] = new Array(this.COLS).fill(null);
        }
        return grid;
    }

    /**
     * Khởi tạo bàn cờ với vị trí ban đầu
     */
    initializeBoard() {
        // Tạo các quân cờ ban đầu
        this.pieces = createInitialPieces();
        
        // Đặt quân vào ma trận
        this.pieces.forEach(piece => {
            this.grid[piece.row][piece.col] = piece;
        });
        
        // Reset trạng thái
        this.currentTurn = PieceColor.RED;
        this.moveHistory = [];
        this.moveHistoryIndex = -1;
        this.selectedPiece = null;
        this.isInCheck = false;
        this.isCheckmate = false;
        this.isStalemate = false;
    }

    /**
     * Lấy quân cờ tại vị trí
     * @param {number} row
     * @param {number} col
     * @returns {Piece|null}
     */
    getPieceAt(row, col) {
        if (!this.isValidPosition(row, col)) {
            return null;
        }
        return this.grid[row][col];
    }

    /**
     * Kiểm tra vị trí có hợp lệ không
     * @param {number} row
     * @param {number} col
     * @returns {boolean}
     */
    isValidPosition(row, col) {
        return row >= 0 && row < this.ROWS && col >= 0 && col < this.COLS;
    }

    /**
     * Kiểm tra vị trí có phải là cung (palace) không
     * Cung là vùng 3x3 ở mỗi đầu bàn cờ (cho Tướng và Sĩ)
     * @param {number} row
     * @param {number} col
     * @param {string} color
     * @returns {boolean}
     */
    isInPalace(row, col, color) {
        if (color === PieceColor.RED) {
            // Cung đỏ: hàng 0-2, cột 3-5
            return row >= 0 && row <= 2 && col >= 3 && col <= 5;
        } else {
            // Cung đen: hàng 7-9, cột 3-5
            return row >= 7 && row <= 9 && col >= 3 && col <= 5;
        }
    }

    /**
     * Kiểm tra vị trí có phải là phía bên của quân không
     * Tượng và Tốt không được qua sông
     * @param {number} row
     * @param {string} color
     * @returns {boolean}
     */
    isOnOwnSide(row, color) {
        if (color === PieceColor.RED) {
            return row <= 4; // Phía đỏ: hàng 0-4
        } else {
            return row >= 5; // Phía đen: hàng 5-9
        }
    }

    /**
     * Kiểm tra vị trí có phải là bờ sông không
     * Sông ở giữa bàn cờ (giữa hàng 4 và 5)
     * @param {number} row
     * @returns {boolean}
     */
    isRiver(row) {
        return row === 4 || row === 5;
    }

    /**
     * Kiểm tra quân đã qua sông chưa
     * @param {number} row
     * @param {string} color
     * @returns {boolean}
     */
    hasCrossedRiver(row, color) {
        if (color === PieceColor.RED) {
            return row > 4; // Đỏ qua sông: hàng > 4
        } else {
            return row < 5; // Đen qua sông: hàng < 5
        }
    }

    /**
     * Đặt quân vào vị trí
     * @param {Piece} piece
     * @param {number} row
     * @param {number} col
     */
    setPieceAt(row, col, piece) {
        if (this.isValidPosition(row, col)) {
            this.grid[row][col] = piece;
            if (piece) {
                piece.row = row;
                piece.col = col;
            }
        }
    }

    /**
     * Xóa quân khỏi vị trí
     * @param {number} row
     * @param {number} col
     */
    removePieceAt(row, col) {
        if (this.isValidPosition(row, col)) {
            const piece = this.grid[row][col];
            this.grid[row][col] = null;
            
            // Xóa khỏi danh sách pieces
            if (piece) {
                const index = this.pieces.indexOf(piece);
                if (index > -1) {
                    this.pieces.splice(index, 1);
                }
            }
            
            return piece;
        }
        return null;
    }

    /**
     * Tìm Tướng của một màu
     * @param {string} color
     * @returns {Piece|null}
     */
    findKing(color) {
        return this.pieces.find(piece => 
            piece.color === color && piece.type === PieceType.KING
        ) || null;
    }

    /**
     * Lấy tất cả quân của một màu
     * @param {string} color
     * @returns {Array<Piece>}
     */
    getPiecesByColor(color) {
        return this.pieces.filter(piece => piece.color === color);
    }

    /**
     * Chọn quân cờ
     * @param {number} row
     * @param {number} col
     * @returns {boolean} true nếu chọn thành công
     */
    selectPiece(row, col) {
        const piece = this.getPieceAt(row, col);
        
        // Chỉ chọn quân cùng màu với lượt hiện tại
        if (piece && piece.color === this.currentTurn) {
            this.selectedPiece = piece;
            return true;
        }
        
        return false;
    }

    /**
     * Bỏ chọn quân
     */
    deselectPiece() {
        this.selectedPiece = null;
    }

    /**
     * Đổi lượt chơi
     */
    switchTurn() {
        this.currentTurn = this.currentTurn === PieceColor.RED ? 
            PieceColor.BLACK : PieceColor.RED;
    }

    /**
     * Thực hiện nước đi (không kiểm tra hợp lệ - sẽ làm ở rules.js)
     * @param {Piece} piece - Quân cần di chuyển
     * @param {number} toRow - Hàng đích
     * @param {number} toCol - Cột đích
     * @returns {Object} Thông tin về nước đi
     */
    makeMove(piece, toRow, toCol) {
        const fromRow = piece.row;
        const fromCol = piece.col;
        const capturedPiece = this.getPieceAt(toRow, toCol);

        // Lưu vào lịch sử
        const move = {
            piece: piece,
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            capturedPiece: capturedPiece,
            turn: this.currentTurn
        };

        // Cắt bỏ lịch sử phía sau nếu đang ở giữa chuỗi undo
        if (this.moveHistoryIndex < this.moveHistory.length - 1) {
            this.moveHistory = this.moveHistory.slice(0, this.moveHistoryIndex + 1);
        }

        this.moveHistory.push(move);
        this.moveHistoryIndex++;

        // Thực hiện di chuyển
        this.grid[fromRow][fromCol] = null;
        
        // Xóa quân bị bắt
        if (capturedPiece) {
            this.removePieceAt(toRow, toCol);
        }
        
        this.setPieceAt(toRow, toCol, piece);
        piece.moveTo(toRow, toCol);

        // Đổi lượt
        this.switchTurn();
        
        return move;
    }

    /**
     * Hoàn tác nước đi
     * @returns {boolean} true nếu hoàn tác thành công
     */
    undoMove() {
        if (this.moveHistoryIndex < 0) {
            return false;
        }

        const move = this.moveHistory[this.moveHistoryIndex];
        this.moveHistoryIndex--;

        // Đưa quân về vị trí cũ
        this.grid[move.to.row][move.to.col] = null;
        this.setPieceAt(move.from.row, move.from.col, move.piece);
        move.piece.row = move.from.row;
        move.piece.col = move.from.col;

        // Khôi phục quân bị bắt
        if (move.capturedPiece) {
            this.setPieceAt(move.to.row, move.to.col, move.capturedPiece);
            this.pieces.push(move.capturedPiece);
        }

        // Đổi lại lượt
        this.currentTurn = move.turn;
        
        return true;
    }

    /**
     * Làm lại nước đi (redo)
     * @returns {boolean} true nếu redo thành công
     */
    redoMove() {
        if (this.moveHistoryIndex >= this.moveHistory.length - 1) {
            return false;
        }

        this.moveHistoryIndex++;
        const move = this.moveHistory[this.moveHistoryIndex];

        // Thực hiện lại nước đi
        this.grid[move.from.row][move.from.col] = null;
        
        if (move.capturedPiece) {
            this.removePieceAt(move.to.row, move.to.col);
        }
        
        this.setPieceAt(move.to.row, move.to.col, move.piece);
        move.piece.moveTo(move.to.row, move.to.col);

        // Đổi lượt
        this.switchTurn();
        
        return true;
    }

    /**
     * Sao chép bàn cờ (deep copy) - dùng cho AI simulation
     * @returns {Board}
     */
    clone() {
        const clonedBoard = new Board();
        clonedBoard.grid = this.createEmptyGrid();
        clonedBoard.pieces = [];
        
        // Clone tất cả quân cờ
        this.pieces.forEach(piece => {
            const clonedPiece = piece.clone();
            clonedBoard.pieces.push(clonedPiece);
            clonedBoard.grid[clonedPiece.row][clonedPiece.col] = clonedPiece;
        });
        
        clonedBoard.currentTurn = this.currentTurn;
        clonedBoard.isInCheck = this.isInCheck;
        clonedBoard.isCheckmate = this.isCheckmate;
        clonedBoard.isStalemate = this.isStalemate;
        
        // Không clone history để tiết kiệm bộ nhớ trong AI
        
        return clonedBoard;
    }

    /**
     * Chuyển đổi board thành JSON (để lưu trữ)
     * @returns {Object}
     */
    toJSON() {
        return {
            pieces: this.pieces.map(p => p.toJSON()),
            currentTurn: this.currentTurn,
            moveHistory: this.moveHistory.map(m => ({
                piece: m.piece.toJSON(),
                from: m.from,
                to: m.to,
                capturedPiece: m.capturedPiece ? m.capturedPiece.toJSON() : null,
                turn: m.turn
            })),
            moveHistoryIndex: this.moveHistoryIndex
        };
    }

    /**
     * Tạo Board từ JSON
     * @param {Object} json
     * @returns {Board}
     */
    static fromJSON(json) {
        const board = new Board();
        board.grid = board.createEmptyGrid();
        board.pieces = [];
        
        // Restore pieces
        json.pieces.forEach(pieceData => {
            const piece = Piece.fromJSON(pieceData);
            board.pieces.push(piece);
            board.grid[piece.row][piece.col] = piece;
        });
        
        board.currentTurn = json.currentTurn;
        board.moveHistoryIndex = json.moveHistoryIndex || -1;
        
        // Restore move history (cần map lại pieces)
        board.moveHistory = (json.moveHistory || []).map(moveData => {
            const piece = board.pieces.find(p => 
                p.type === moveData.piece.type && 
                p.color === moveData.piece.color &&
                p.row === moveData.to.row &&
                p.col === moveData.to.col
            );
            
            return {
                piece: piece,
                from: moveData.from,
                to: moveData.to,
                capturedPiece: moveData.capturedPiece ? 
                    Piece.fromJSON(moveData.capturedPiece) : null,
                turn: moveData.turn
            };
        });
        
        return board;
    }

    /**
     * Debug: In ra bàn cờ dạng text
     */
    printBoard() {
        console.log('\n=== BÀNG CỜ ===');
        for (let row = this.ROWS - 1; row >= 0; row--) {
            let line = `${row} |`;
            for (let col = 0; col < this.COLS; col++) {
                const piece = this.grid[row][col];
                if (piece) {
                    line += ` ${piece.getCharacter()} `;
                } else {
                    line += ' · ';
                }
            }
            console.log(line);
        }
        console.log('   ' + '-'.repeat(this.COLS * 3));
        console.log('    ' + Array.from({length: this.COLS}, (_, i) => i).join('  '));
        console.log(`Lượt: ${this.currentTurn}`);
    }
}
