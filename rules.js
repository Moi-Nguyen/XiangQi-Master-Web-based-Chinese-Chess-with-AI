/**
 * ========================================
 * RULES.JS - Xiangqi Game Rules
 * ========================================
 * Luật di chuyển và validation cho cờ tướng
 */

import { PieceType, PieceColor } from './piece.js';

/**
 * Class quản lý luật chơi cờ tướng
 */
export class XiangqiRules {
    constructor(board) {
        this.board = board;
    }

    /**
     * Lấy tất cả nước đi hợp lệ cho một quân cờ
     * @param {Piece} piece
     * @returns {Array<{row: number, col: number}>}
     */
    getValidMoves(piece) {
        if (!piece) return [];

        let moves = [];

        switch (piece.type) {
            case PieceType.KING:
                moves = this.getKingMoves(piece);
                break;
            case PieceType.ADVISOR:
                moves = this.getAdvisorMoves(piece);
                break;
            case PieceType.ELEPHANT:
                moves = this.getElephantMoves(piece);
                break;
            case PieceType.HORSE:
                moves = this.getHorseMoves(piece);
                break;
            case PieceType.CHARIOT:
                moves = this.getChariotMoves(piece);
                break;
            case PieceType.CANNON:
                moves = this.getCannonMoves(piece);
                break;
            case PieceType.SOLDIER:
                moves = this.getSoldierMoves(piece);
                break;
        }

        // Lọc bỏ các nước đi khiến tướng bị chiếu
        moves = moves.filter(move => 
            !this.wouldBeInCheck(piece, move.row, move.col)
        );

        return moves;
    }

    /**
     * Kiểm tra nước đi có hợp lệ không
     * @param {Piece} piece
     * @param {number} toRow
     * @param {number} toCol
     * @returns {boolean}
     */
    isValidMove(piece, toRow, toCol) {
        const validMoves = this.getValidMoves(piece);
        return validMoves.some(move => move.row === toRow && move.col === toCol);
    }

    /**
     * ========================================
     * TƯỚNG (KING) - 帥/將
     * ========================================
     * - Chỉ di chuyển trong cung (3x3)
     * - Chỉ đi 1 ô theo chiều ngang hoặc dọc
     * - Không được đối mặt trực tiếp với tướng địch (Flying General Rule)
     */
    getKingMoves(king) {
        const moves = [];
        const { row, col, color } = king;

        // 4 hướng: lên, xuống, trái, phải
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            // Phải trong cung
            if (!this.board.isInPalace(newRow, newCol, color)) {
                continue;
            }

            // Không ăn quân cùng màu
            const targetPiece = this.board.getPieceAt(newRow, newCol);
            if (targetPiece && targetPiece.color === color) {
                continue;
            }

            moves.push({ row: newRow, col: newCol });
        }

        return moves;
    }

    /**
     * ========================================
     * SĨ (ADVISOR) - 仕/士
     * ========================================
     * - Chỉ di chuyển trong cung (3x3)
     * - Chỉ đi chéo 1 ô
     */
    getAdvisorMoves(advisor) {
        const moves = [];
        const { row, col, color } = advisor;

        // 4 hướng chéo
        const directions = [
            [-1, -1], [-1, 1], [1, -1], [1, 1]
        ];

        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            // Phải trong cung
            if (!this.board.isInPalace(newRow, newCol, color)) {
                continue;
            }

            // Không ăn quân cùng màu
            const targetPiece = this.board.getPieceAt(newRow, newCol);
            if (targetPiece && targetPiece.color === color) {
                continue;
            }

            moves.push({ row: newRow, col: newCol });
        }

        return moves;
    }

    /**
     * ========================================
     * TƯỢNG (ELEPHANT) - 相/象
     * ========================================
     * - Không được qua sông
     * - Đi chéo 2 ô (hình chữ điền)
     * - Có thể bị chặn ở ô giữa (chặn tượng)
     */
    getElephantMoves(elephant) {
        const moves = [];
        const { row, col, color } = elephant;

        // 4 hướng chéo, mỗi hướng đi 2 ô
        const directions = [
            [-2, -2, -1, -1], // Lên-trái
            [-2, 2, -1, 1],   // Lên-phải
            [2, -2, 1, -1],   // Xuống-trái
            [2, 2, 1, 1]      // Xuống-phải
        ];

        for (const [dRow, dCol, blockRow, blockCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            // Phải trong giới hạn bàn cờ
            if (!this.board.isValidPosition(newRow, newCol)) {
                continue;
            }

            // Không được qua sông
            if (!this.board.isOnOwnSide(newRow, color)) {
                continue;
            }

            // Kiểm tra bị chặn ở ô giữa
            const blockingRow = row + blockRow;
            const blockingCol = col + blockCol;
            if (this.board.getPieceAt(blockingRow, blockingCol)) {
                continue; // Bị chặn tượng
            }

            // Không ăn quân cùng màu
            const targetPiece = this.board.getPieceAt(newRow, newCol);
            if (targetPiece && targetPiece.color === color) {
                continue;
            }

            moves.push({ row: newRow, col: newCol });
        }

        return moves;
    }

    /**
     * ========================================
     * MÃ (HORSE) - 傌/馬
     * ========================================
     * - Đi hình chữ "日"
     * - Có thể bị chặn ở ô liền kề (chặn mã)
     */
    getHorseMoves(horse) {
        const moves = [];
        const { row, col, color } = horse;

        // 8 vị trí có thể đi (hình chữ "日")
        // Format: [newRow, newCol, blockingRow, blockingCol]
        const positions = [
            [-2, -1, -1, 0],  // Lên 2, trái 1 (chặn ở lên 1)
            [-2, 1, -1, 0],   // Lên 2, phải 1 (chặn ở lên 1)
            [-1, -2, 0, -1],  // Lên 1, trái 2 (chặn ở trái 1)
            [-1, 2, 0, 1],    // Lên 1, phải 2 (chặn ở phải 1)
            [1, -2, 0, -1],   // Xuống 1, trái 2 (chặn ở trái 1)
            [1, 2, 0, 1],     // Xuống 1, phải 2 (chặn ở phải 1)
            [2, -1, 1, 0],    // Xuống 2, trái 1 (chặn ở xuống 1)
            [2, 1, 1, 0]      // Xuống 2, phải 1 (chặn ở xuống 1)
        ];

        for (const [dRow, dCol, blockRow, blockCol] of positions) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            // Phải trong giới hạn bàn cờ
            if (!this.board.isValidPosition(newRow, newCol)) {
                continue;
            }

            // Kiểm tra bị chặn mã
            const blockingRow = row + blockRow;
            const blockingCol = col + blockCol;
            if (this.board.getPieceAt(blockingRow, blockingCol)) {
                continue; // Bị chặn mã
            }

            // Không ăn quân cùng màu
            const targetPiece = this.board.getPieceAt(newRow, newCol);
            if (targetPiece && targetPiece.color === color) {
                continue;
            }

            moves.push({ row: newRow, col: newCol });
        }

        return moves;
    }

    /**
     * ========================================
     * XE (CHARIOT) - 俥/車
     * ========================================
     * - Đi thẳng theo hàng hoặc cột
     * - Không giới hạn số ô
     * - Không được nhảy qua quân khác
     */
    getChariotMoves(chariot) {
        const moves = [];
        const { row, col, color } = chariot;

        // 4 hướng: lên, xuống, trái, phải
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;

            // Đi cho đến khi gặp biên hoặc quân cờ
            while (this.board.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board.getPieceAt(newRow, newCol);

                if (targetPiece) {
                    // Nếu là quân địch, có thể ăn
                    if (targetPiece.color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break; // Dừng lại khi gặp quân
                }

                moves.push({ row: newRow, col: newCol });
                newRow += dRow;
                newCol += dCol;
            }
        }

        return moves;
    }

    /**
     * ========================================
     * PHÁO (CANNON) - 炮/砲
     * ========================================
     * - Di chuyển như Xe (thẳng, không giới hạn)
     * - Ăn quân phải nhảy qua ĐÚNG 1 quân (kể cả địch lẫn mình)
     */
    getCannonMoves(cannon) {
        const moves = [];
        const { row, col, color } = cannon;

        // 4 hướng: lên, xuống, trái, phải
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;
            let hasJumped = false; // Đã nhảy qua quân chưa

            while (this.board.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board.getPieceAt(newRow, newCol);

                if (!hasJumped) {
                    // Chưa nhảy: di chuyển bình thường
                    if (targetPiece) {
                        hasJumped = true; // Đã gặp quân để nhảy
                    } else {
                        moves.push({ row: newRow, col: newCol });
                    }
                } else {
                    // Đã nhảy: chỉ có thể ăn quân địch
                    if (targetPiece) {
                        if (targetPiece.color !== color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break; // Dừng sau khi gặp quân thứ 2
                    }
                }

                newRow += dRow;
                newCol += dCol;
            }
        }

        return moves;
    }

    /**
     * ========================================
     * TỐT/BINH (SOLDIER) - 兵/卒
     * ========================================
     * - Trước khi qua sông: chỉ đi thẳng 1 ô
     * - Sau khi qua sông: đi thẳng hoặc ngang 1 ô
     * - Không được lùi
     */
    getSoldierMoves(soldier) {
        const moves = [];
        const { row, col, color } = soldier;

        const forward = color === PieceColor.RED ? 1 : -1;

        // Luôn có thể đi thẳng
        const forwardRow = row + forward;
        if (this.board.isValidPosition(forwardRow, col)) {
            const targetPiece = this.board.getPieceAt(forwardRow, col);
            if (!targetPiece || targetPiece.color !== color) {
                moves.push({ row: forwardRow, col });
            }
        }

        // Nếu đã qua sông, có thể đi ngang
        if (this.board.hasCrossedRiver(row, color)) {
            // Trái
            if (this.board.isValidPosition(row, col - 1)) {
                const targetPiece = this.board.getPieceAt(row, col - 1);
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push({ row, col: col - 1 });
                }
            }

            // Phải
            if (this.board.isValidPosition(row, col + 1)) {
                const targetPiece = this.board.getPieceAt(row, col + 1);
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push({ row, col: col + 1 });
                }
            }
        }

        return moves;
    }

    /**
     * ========================================
     * KIỂM TRA CHIẾU TƯỚNG
     * ========================================
     */

    /**
     * Kiểm tra một màu có đang bị chiếu không
     * @param {string} color
     * @returns {boolean}
     */
    isInCheck(color) {
        const king = this.board.findKing(color);
        if (!king) return false;

        const opponentColor = color === PieceColor.RED ? PieceColor.BLACK : PieceColor.RED;
        const opponentPieces = this.board.getPiecesByColor(opponentColor);

        // Kiểm tra xem có quân địch nào có thể tấn công tướng không
        for (const piece of opponentPieces) {
            const moves = this.getPieceMoves(piece);
            if (moves.some(move => move.row === king.row && move.col === king.col)) {
                return true;
            }
        }

        // Kiểm tra Flying General Rule (hai tướng đối mặt)
        return this.checkFlyingGeneral(king);
    }

    /**
     * Lấy nước đi của quân (không check chiếu tướng)
     * @param {Piece} piece
     * @returns {Array}
     */
    getPieceMoves(piece) {
        switch (piece.type) {
            case PieceType.KING:
                return this.getKingMoves(piece);
            case PieceType.ADVISOR:
                return this.getAdvisorMoves(piece);
            case PieceType.ELEPHANT:
                return this.getElephantMoves(piece);
            case PieceType.HORSE:
                return this.getHorseMoves(piece);
            case PieceType.CHARIOT:
                return this.getChariotMoves(piece);
            case PieceType.CANNON:
                return this.getCannonMoves(piece);
            case PieceType.SOLDIER:
                return this.getSoldierMoves(piece);
            default:
                return [];
        }
    }

    /**
     * Kiểm tra Flying General Rule (hai tướng đối mặt trực tiếp)
     * @param {Piece} king
     * @returns {boolean}
     */
    checkFlyingGeneral(king) {
        const opponentColor = king.color === PieceColor.RED ? PieceColor.BLACK : PieceColor.RED;
        const opponentKing = this.board.findKing(opponentColor);

        if (!opponentKing) return false;

        // Hai tướng phải cùng cột
        if (king.col !== opponentKing.col) return false;

        // Kiểm tra có quân nào ở giữa không
        const minRow = Math.min(king.row, opponentKing.row);
        const maxRow = Math.max(king.row, opponentKing.row);

        for (let row = minRow + 1; row < maxRow; row++) {
            if (this.board.getPieceAt(row, king.col)) {
                return false; // Có quân chặn giữa
            }
        }

        return true; // Flying General - vi phạm luật!
    }

    /**
     * Kiểm tra nước đi có làm tướng bị chiếu không
     * @param {Piece} piece
     * @param {number} toRow
     * @param {number} toCol
     * @returns {boolean}
     */
    wouldBeInCheck(piece, toRow, toCol) {
        // Clone board để simulation
        const tempBoard = this.board.clone();
        const tempPiece = tempBoard.getPieceAt(piece.row, piece.col);

        if (!tempPiece) return true;

        // Thực hiện nước đi tạm thời
        const targetPiece = tempBoard.getPieceAt(toRow, toCol);
        if (targetPiece) {
            tempBoard.removePieceAt(toRow, toCol);
        }
        tempBoard.grid[piece.row][piece.col] = null;
        tempBoard.setPieceAt(toRow, toCol, tempPiece);

        // Tạo rules mới cho board tạm
        const tempRules = new XiangqiRules(tempBoard);

        // Kiểm tra có bị chiếu không
        return tempRules.isInCheck(piece.color);
    }

    /**
     * Kiểm tra chiếu hết (checkmate)
     * @param {string} color
     * @returns {boolean}
     */
    isCheckmate(color) {
        // Phải đang bị chiếu
        if (!this.isInCheck(color)) {
            return false;
        }

        // Kiểm tra xem có nước đi nào thoát chiếu không
        const pieces = this.board.getPiecesByColor(color);
        for (const piece of pieces) {
            const validMoves = this.getValidMoves(piece);
            if (validMoves.length > 0) {
                return false; // Còn nước đi hợp lệ
            }
        }

        return true; // Chiếu hết!
    }

    /**
     * Kiểm tra hòa cờ (stalemate)
     * @param {string} color
     * @returns {boolean}
     */
    isStalemate(color) {
        // Không bị chiếu nhưng không có nước đi hợp lệ
        if (this.isInCheck(color)) {
            return false;
        }

        const pieces = this.board.getPiecesByColor(color);
        for (const piece of pieces) {
            const validMoves = this.getValidMoves(piece);
            if (validMoves.length > 0) {
                return false;
            }
        }

        return true; // Hòa cờ
    }

    /**
     * Lấy tất cả nước đi hợp lệ của một màu
     * @param {string} color
     * @returns {Array<{piece: Piece, moves: Array}>}
     */
    getAllValidMoves(color) {
        const pieces = this.board.getPiecesByColor(color);
        const allMoves = [];

        for (const piece of pieces) {
            const moves = this.getValidMoves(piece);
            if (moves.length > 0) {
                allMoves.push({ piece, moves });
            }
        }

        return allMoves;
    }
}
