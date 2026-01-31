/**
 * ========================================
 * EVALUATE.JS - Position Evaluation for AI
 * ========================================
 * Đánh giá giá trị của vị trí bàn cờ
 */

import { PieceType, PieceColor, PieceValue } from '../piece.js';

/**
 * Bảng vị trí cho từng loại quân (Position Square Tables)
 * Giá trị cao = vị trí tốt
 */

// Tướng (King) - Ưu tiên ở giữa cung
const KING_POSITION_RED = [
    [0,   0,   0,   8,   9,   8,   0,   0,   0],
    [0,   0,   0,   9,  10,   9,   0,   0,   0],
    [0,   0,   0,   8,   8,   8,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0]
];

// Sĩ (Advisor)
const ADVISOR_POSITION_RED = [
    [0,   0,   0,  20,   0,  20,   0,   0,   0],
    [0,   0,   0,   0,  23,   0,   0,   0,   0],
    [0,   0,   0,  20,   0,  20,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0]
];

// Tượng (Elephant) - Ưu tiên giữ vị trí phòng thủ
const ELEPHANT_POSITION_RED = [
    [0,   0,  20,   0,   0,   0,  20,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [18,   0,   0,   0,  23,   0,   0,   0,  18],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,  20,   0,   0,   0,  20,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0],
    [0,   0,   0,   0,   0,   0,   0,   0,   0]
];

// Mã (Horse) - Ưu tiên vị trí trung tâm
const HORSE_POSITION_RED = [
    [90,  90, 110, 103,  90, 103, 110,  90,  90],
    [90, 103, 113, 116, 113, 116, 113, 103,  90],
    [92, 105, 116, 120, 120, 120, 116, 105,  92],
    [93, 108, 116, 121, 123, 121, 116, 108,  93],
    [90, 100, 107, 115, 120, 115, 107, 100,  90],
    [90, 100, 104, 106, 107, 106, 104, 100,  90],
    [92,  98,  99, 103, 103, 103,  99,  98,  92],
    [92,  94,  98,  95,  92,  95,  98,  94,  92],
    [90,  96, 103,  97,  94,  97, 103,  96,  90],
    [85,  90,  92,  93,  78,  93,  92,  90,  85]
];

// Xe (Chariot) - Quân mạnh, ưu tiên tấn công
const CHARIOT_POSITION_RED = [
    [206, 208, 207, 213, 214, 213, 207, 208, 206],
    [206, 212, 209, 216, 216, 216, 209, 212, 206],
    [206, 208, 207, 214, 216, 214, 207, 208, 206],
    [206, 213, 213, 216, 216, 216, 213, 213, 206],
    [208, 211, 211, 214, 215, 214, 211, 211, 208],
    [208, 212, 212, 214, 215, 214, 212, 212, 208],
    [204, 209, 204, 212, 214, 212, 204, 209, 204],
    [198, 208, 204, 212, 212, 212, 204, 208, 198],
    [200, 208, 206, 212, 200, 212, 206, 208, 200],
    [194, 206, 204, 212, 200, 212, 204, 206, 194]
];

// Pháo (Cannon) - Ưu tiên vị trí linh hoạt
const CANNON_POSITION_RED = [
    [100, 100,  96,  91,  90,  91,  96, 100, 100],
    [ 98,  98,  96,  92,  89,  92,  96,  98,  98],
    [ 97,  97,  96,  91,  92,  91,  96,  97,  97],
    [ 96,  99,  99,  98, 100,  98,  99,  99,  96],
    [ 96,  96,  96,  96, 100,  96,  96,  96,  96],
    [ 95,  96,  99,  96, 100,  96,  99,  96,  95],
    [ 96,  96,  96,  96,  96,  96,  96,  96,  96],
    [ 97,  96, 100,  99, 101,  99, 100,  96,  97],
    [ 96,  97,  98,  98,  98,  98,  98,  97,  96],
    [ 96,  96,  97,  99,  99,  99,  97,  96,  96]
];

// Tốt (Soldier) - Trước sông thấp, sau sông cao
const SOLDIER_POSITION_RED = [
    [ 9,   9,   9,  11,  13,  11,   9,   9,   9],
    [19,  24,  34,  42,  44,  42,  34,  24,  19],
    [19,  24,  32,  37,  37,  37,  32,  24,  19],
    [19,  23,  27,  29,  30,  29,  27,  23,  19],
    [14,  18,  20,  27,  29,  27,  20,  18,  14],
    [ 7,   0,  13,   0,  16,   0,  13,   0,   7],
    [ 7,   0,   7,   0,  15,   0,   7,   0,   7],
    [ 0,   0,   0,   0,   0,   0,   0,   0,   0],
    [ 0,   0,   0,   0,   0,   0,   0,   0,   0],
    [ 0,   0,   0,   0,   0,   0,   0,   0,   0]
];

/**
 * Class đánh giá vị trí bàn cờ
 */
export class Evaluator {
    constructor() {
        this.positionTables = {
            [PieceType.KING]: KING_POSITION_RED,
            [PieceType.ADVISOR]: ADVISOR_POSITION_RED,
            [PieceType.ELEPHANT]: ELEPHANT_POSITION_RED,
            [PieceType.HORSE]: HORSE_POSITION_RED,
            [PieceType.CHARIOT]: CHARIOT_POSITION_RED,
            [PieceType.CANNON]: CANNON_POSITION_RED,
            [PieceType.SOLDIER]: SOLDIER_POSITION_RED
        };
    }

    /**
     * Đánh giá toàn bộ vị trí bàn cờ
     * Giá trị dương = Đỏ tốt hơn, Âm = Đen tốt hơn
     * @param {Board} board
     * @returns {number}
     */
    evaluate(board) {
        let score = 0;

        // Đánh giá từng quân cờ
        for (const piece of board.pieces) {
            const pieceScore = this.evaluatePiece(piece);
            score += piece.color === PieceColor.RED ? pieceScore : -pieceScore;
        }

        // Bonus: Kiểm soát trung tâm
        score += this.evaluateControl(board);

        // Penalty: Bị chiếu tướng
        score += this.evaluateSafety(board);

        return score;
    }

    /**
     * Đánh giá một quân cờ
     * @param {Piece} piece
     * @returns {number}
     */
    evaluatePiece(piece) {
        // Giá trị cơ bản của quân
        let score = PieceValue[piece.type];

        // Bonus vị trí
        const positionBonus = this.getPositionBonus(piece);
        score += positionBonus;

        return score;
    }

    /**
     * Lấy bonus vị trí cho quân cờ
     * @param {Piece} piece
     * @returns {number}
     */
    getPositionBonus(piece) {
        const table = this.positionTables[piece.type];
        if (!table) return 0;

        let row = piece.row;
        
        // Đảo bảng cho quân đen (mirror vertically)
        if (piece.color === PieceColor.BLACK) {
            row = 9 - row;
        }

        return table[row][piece.col] || 0;
    }

    /**
     * Đánh giá khả năng kiểm soát bàn cờ
     * @param {Board} board
     * @returns {number}
     */
    evaluateControl(board) {
        let score = 0;

        // Đếm số nước đi có thể (mobility)
        const redPieces = board.getPiecesByColor(PieceColor.RED);
        const blackPieces = board.getPiecesByColor(PieceColor.BLACK);

        // Tính mobility (đơn giản hóa, không cần rules để tăng tốc)
        score += redPieces.length * 2;
        score -= blackPieces.length * 2;

        return score;
    }

    /**
     * Đánh giá an toàn của tướng
     * @param {Board} board
     * @returns {number}
     */
    evaluateSafety(board) {
        let score = 0;

        // Penalty lớn nếu tướng bị chiếu
        // (Sẽ implement khi tích hợp với rules)

        return score;
    }

    /**
     * Đánh giá nhanh cho ordering moves
     * @param {Piece} piece
     * @param {number} toRow
     * @param {number} toCol
     * @param {Piece|null} capturedPiece
     * @returns {number}
     */
    quickEvaluateMove(piece, toRow, toCol, capturedPiece) {
        let score = 0;

        // Ăn quân = điểm cao
        if (capturedPiece) {
            score += PieceValue[capturedPiece.type] * 10;
            
            // Ăn quân giá trị cao bằng quân giá trị thấp = tốt hơn
            score += (PieceValue[capturedPiece.type] - PieceValue[piece.type]);
        }

        // Vị trí tốt hơn
        const currentBonus = this.getPositionBonus(piece);
        const tempPiece = piece.clone();
        tempPiece.row = toRow;
        tempPiece.col = toCol;
        const newBonus = this.getPositionBonus(tempPiece);
        
        score += (newBonus - currentBonus);

        return score;
    }
}
