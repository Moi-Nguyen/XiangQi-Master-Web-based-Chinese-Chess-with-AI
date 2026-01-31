/**
 * ========================================
 * PIECE.JS - Xiangqi Piece Definitions
 * ========================================
 * Định nghĩa các loại quân cờ và thuộc tính
 */

// Các loại quân cờ
export const PieceType = {
    KING: 'king',       // Tướng/Sĩ
    ADVISOR: 'advisor', // Sĩ
    ELEPHANT: 'elephant', // Tượng
    HORSE: 'horse',     // Mã
    CHARIOT: 'chariot', // Xe
    CANNON: 'cannon',   // Pháo
    SOLDIER: 'soldier'  // Tốt/Binh
};

// Màu quân cờ
export const PieceColor = {
    RED: 'red',
    BLACK: 'black'
};

// Giá trị điểm của từng loại quân (dùng cho AI evaluation)
export const PieceValue = {
    [PieceType.KING]: 10000,
    [PieceType.ADVISOR]: 200,
    [PieceType.ELEPHANT]: 200,
    [PieceType.HORSE]: 400,
    [PieceType.CHARIOT]: 900,
    [PieceType.CANNON]: 450,
    [PieceType.SOLDIER]: 100
};

// Ký hiệu chữ Hán cho quân cờ
export const PieceCharacters = {
    red: {
        [PieceType.KING]: '帥',      // Soái (Tướng Đỏ)
        [PieceType.ADVISOR]: '仕',   // Sĩ Đỏ
        [PieceType.ELEPHANT]: '相',  // Tướng (Tượng Đỏ)
        [PieceType.HORSE]: '傌',     // Mã Đỏ
        [PieceType.CHARIOT]: '俥',   // Xe Đỏ
        [PieceType.CANNON]: '炮',    // Pháo Đỏ
        [PieceType.SOLDIER]: '兵'    // Binh Đỏ
    },
    black: {
        [PieceType.KING]: '將',      // Tướng Đen
        [PieceType.ADVISOR]: '士',   // Sĩ Đen
        [PieceType.ELEPHANT]: '象',  // Tượng Đen
        [PieceType.HORSE]: '馬',     // Mã Đen
        [PieceType.CHARIOT]: '車',   // Xe Đen
        [PieceType.CANNON]: '砲',    // Pháo Đen
        [PieceType.SOLDIER]: '卒'    // Tốt Đen
    }
};

/**
 * Class đại diện cho một quân cờ
 */
export class Piece {
    /**
     * @param {string} type - Loại quân (từ PieceType)
     * @param {string} color - Màu quân (từ PieceColor)
     * @param {number} row - Hàng (0-9)
     * @param {number} col - Cột (0-8)
     */
    constructor(type, color, row, col) {
        this.type = type;
        this.color = color;
        this.row = row;
        this.col = col;
        this.hasMoved = false; // Theo dõi quân đã di chuyển chưa (có thể dùng cho quy tắc đặc biệt)
    }

    /**
     * Lấy ký tự Hán của quân cờ
     * @returns {string}
     */
    getCharacter() {
        return PieceCharacters[this.color][this.type];
    }

    /**
     * Lấy giá trị điểm của quân
     * @returns {number}
     */
    getValue() {
        return PieceValue[this.type];
    }

    /**
     * Kiểm tra quân có phải là Tướng không
     * @returns {boolean}
     */
    isKing() {
        return this.type === PieceType.KING;
    }

    /**
     * Kiểm tra quân có cùng màu với quân khác không
     * @param {Piece} otherPiece
     * @returns {boolean}
     */
    isSameColor(otherPiece) {
        return otherPiece && this.color === otherPiece.color;
    }

    /**
     * Di chuyển quân đến vị trí mới
     * @param {number} newRow
     * @param {number} newCol
     */
    moveTo(newRow, newCol) {
        this.row = newRow;
        this.col = newCol;
        this.hasMoved = true;
    }

    /**
     * Tạo bản sao của quân cờ
     * @returns {Piece}
     */
    clone() {
        const clonedPiece = new Piece(this.type, this.color, this.row, this.col);
        clonedPiece.hasMoved = this.hasMoved;
        return clonedPiece;
    }

    /**
     * Chuyển đổi thành object đơn giản (để lưu trữ)
     * @returns {Object}
     */
    toJSON() {
        return {
            type: this.type,
            color: this.color,
            row: this.row,
            col: this.col,
            hasMoved: this.hasMoved
        };
    }

    /**
     * Tạo Piece từ object JSON
     * @param {Object} json
     * @returns {Piece}
     */
    static fromJSON(json) {
        const piece = new Piece(json.type, json.color, json.row, json.col);
        piece.hasMoved = json.hasMoved || false;
        return piece;
    }
}

/**
 * Tạo bộ quân cờ ban đầu cho cờ tướng
 * @returns {Array<Piece>}
 */
export function createInitialPieces() {
    const pieces = [];

    // ===== QUÂN ĐỎ (RED) - Phía dưới (hàng 0-4) =====
    
    // Xe Đỏ
    pieces.push(new Piece(PieceType.CHARIOT, PieceColor.RED, 0, 0));
    pieces.push(new Piece(PieceType.CHARIOT, PieceColor.RED, 0, 8));
    
    // Mã Đỏ
    pieces.push(new Piece(PieceType.HORSE, PieceColor.RED, 0, 1));
    pieces.push(new Piece(PieceType.HORSE, PieceColor.RED, 0, 7));
    
    // Tượng Đỏ
    pieces.push(new Piece(PieceType.ELEPHANT, PieceColor.RED, 0, 2));
    pieces.push(new Piece(PieceType.ELEPHANT, PieceColor.RED, 0, 6));
    
    // Sĩ Đỏ
    pieces.push(new Piece(PieceType.ADVISOR, PieceColor.RED, 0, 3));
    pieces.push(new Piece(PieceType.ADVISOR, PieceColor.RED, 0, 5));
    
    // Tướng Đỏ
    pieces.push(new Piece(PieceType.KING, PieceColor.RED, 0, 4));
    
    // Pháo Đỏ
    pieces.push(new Piece(PieceType.CANNON, PieceColor.RED, 2, 1));
    pieces.push(new Piece(PieceType.CANNON, PieceColor.RED, 2, 7));
    
    // Tốt Đỏ
    for (let col = 0; col <= 8; col += 2) {
        pieces.push(new Piece(PieceType.SOLDIER, PieceColor.RED, 3, col));
    }

    // ===== QUÂN ĐEN (BLACK) - Phía trên (hàng 5-9) =====
    
    // Xe Đen
    pieces.push(new Piece(PieceType.CHARIOT, PieceColor.BLACK, 9, 0));
    pieces.push(new Piece(PieceType.CHARIOT, PieceColor.BLACK, 9, 8));
    
    // Mã Đen
    pieces.push(new Piece(PieceType.HORSE, PieceColor.BLACK, 9, 1));
    pieces.push(new Piece(PieceType.HORSE, PieceColor.BLACK, 9, 7));
    
    // Tượng Đen
    pieces.push(new Piece(PieceType.ELEPHANT, PieceColor.BLACK, 9, 2));
    pieces.push(new Piece(PieceType.ELEPHANT, PieceColor.BLACK, 9, 6));
    
    // Sĩ Đen
    pieces.push(new Piece(PieceType.ADVISOR, PieceColor.BLACK, 9, 3));
    pieces.push(new Piece(PieceType.ADVISOR, PieceColor.BLACK, 9, 5));
    
    // Tướng Đen
    pieces.push(new Piece(PieceType.KING, PieceColor.BLACK, 9, 4));
    
    // Pháo Đen
    pieces.push(new Piece(PieceType.CANNON, PieceColor.BLACK, 7, 1));
    pieces.push(new Piece(PieceType.CANNON, PieceColor.BLACK, 7, 7));
    
    // Tốt Đen
    for (let col = 0; col <= 8; col += 2) {
        pieces.push(new Piece(PieceType.SOLDIER, PieceColor.BLACK, 6, col));
    }

    return pieces;
}
