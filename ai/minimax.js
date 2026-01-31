/**
 * ========================================
 * MINIMAX.JS - AI Engine with Alpha-Beta Pruning
 * ========================================
 * Thuật toán Minimax với Alpha-Beta Pruning cho AI
 */

import { PieceColor } from '../piece.js';
import { XiangqiRules } from '../rules.js';
import { Evaluator } from './evaluate.js';

/**
 * Class AI Engine sử dụng Minimax Algorithm
 */
export class MinimaxAI {
    constructor(maxDepth = 3) {
        this.maxDepth = maxDepth;
        this.evaluator = new Evaluator();
        this.nodesExplored = 0;
        this.movesOrdered = true; // Bật move ordering để tăng hiệu quả alpha-beta
    }

    /**
     * Tìm nước đi tốt nhất cho AI
     * @param {Board} board
     * @param {string} aiColor - Màu của AI (RED hoặc BLACK)
     * @returns {Object|null} {piece, move, score}
     */
    findBestMove(board, aiColor) {
        console.log(`🤖 AI bắt đầu tính toán (Depth ${this.maxDepth})...`);
        this.nodesExplored = 0;
        const startTime = Date.now();

        const rules = new XiangqiRules(board);
        const isMaximizing = aiColor === PieceColor.RED;

        let bestMove = null;
        let bestScore = isMaximizing ? -Infinity : Infinity;
        let alpha = -Infinity;
        let beta = Infinity;

        // Lấy tất cả nước đi hợp lệ
        const allMoves = this.getAllMoves(board, rules, aiColor);

        if (allMoves.length === 0) {
            console.log('❌ Không có nước đi hợp lệ!');
            return null;
        }

        // Sắp xếp nước đi (move ordering) để alpha-beta pruning hiệu quả hơn
        if (this.movesOrdered) {
            this.orderMoves(allMoves, board);
        }

        // Duyệt qua tất cả nước đi
        for (const moveData of allMoves) {
            const { piece, move } = moveData;

            // Clone board và thực hiện nước đi
            const tempBoard = board.clone();
            const tempPiece = tempBoard.getPieceAt(piece.row, piece.col);
            tempBoard.makeMove(tempPiece, move.row, move.col);

            // Gọi minimax
            const score = this.minimax(
                tempBoard,
                this.maxDepth - 1,
                alpha,
                beta,
                !isMaximizing
            );

            // Cập nhật best move
            if (isMaximizing) {
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = { piece, move, score };
                }
                alpha = Math.max(alpha, score);
            } else {
                if (score < bestScore) {
                    bestScore = score;
                    bestMove = { piece, move, score };
                }
                beta = Math.min(beta, score);
            }
        }

        const elapsed = Date.now() - startTime;
        console.log(`✅ AI hoàn thành: ${this.nodesExplored} nodes, ${elapsed}ms`);
        console.log(`   Nước đi: ${bestMove.piece.getCharacter()} → (${bestMove.move.row},${bestMove.move.col}), Score: ${bestScore}`);

        return bestMove;
    }

    /**
     * Thuật toán Minimax với Alpha-Beta Pruning
     * @param {Board} board
     * @param {number} depth - Độ sâu còn lại
     * @param {number} alpha
     * @param {number} beta
     * @param {boolean} isMaximizing - true = RED, false = BLACK
     * @returns {number} Điểm đánh giá
     */
    minimax(board, depth, alpha, beta, isMaximizing) {
        this.nodesExplored++;

        // Điều kiện dừng: hết depth hoặc game over
        if (depth === 0) {
            return this.evaluator.evaluate(board);
        }

        const rules = new XiangqiRules(board);
        const currentColor = isMaximizing ? PieceColor.RED : PieceColor.BLACK;

        // Kiểm tra game over
        if (rules.isCheckmate(currentColor)) {
            // Checkmate = rất tệ (hoặc rất tốt)
            return isMaximizing ? -100000 + (this.maxDepth - depth) : 100000 - (this.maxDepth - depth);
        }

        if (rules.isStalemate(currentColor)) {
            return 0; // Hòa = 0 điểm
        }

        const allMoves = this.getAllMoves(board, rules, currentColor);

        if (allMoves.length === 0) {
            // Không có nước đi = game over
            return isMaximizing ? -99999 : 99999;
        }

        // Move ordering
        if (this.movesOrdered && depth > 1) {
            this.orderMoves(allMoves, board);
        }

        if (isMaximizing) {
            // Maximizing player (RED)
            let maxEval = -Infinity;

            for (const moveData of allMoves) {
                const { piece, move } = moveData;

                // Clone và thực hiện nước đi
                const tempBoard = board.clone();
                const tempPiece = tempBoard.getPieceAt(piece.row, piece.col);
                tempBoard.makeMove(tempPiece, move.row, move.col);

                const eval_score = this.minimax(tempBoard, depth - 1, alpha, beta, false);
                maxEval = Math.max(maxEval, eval_score);

                alpha = Math.max(alpha, eval_score);
                if (beta <= alpha) {
                    break; // Beta cutoff
                }
            }

            return maxEval;
        } else {
            // Minimizing player (BLACK)
            let minEval = Infinity;

            for (const moveData of allMoves) {
                const { piece, move } = moveData;

                const tempBoard = board.clone();
                const tempPiece = tempBoard.getPieceAt(piece.row, piece.col);
                tempBoard.makeMove(tempPiece, move.row, move.col);

                const eval_score = this.minimax(tempBoard, depth - 1, alpha, beta, true);
                minEval = Math.min(minEval, eval_score);

                beta = Math.min(beta, eval_score);
                if (beta <= alpha) {
                    break; // Alpha cutoff
                }
            }

            return minEval;
        }
    }

    /**
     * Lấy tất cả nước đi hợp lệ
     * @param {Board} board
     * @param {XiangqiRules} rules
     * @param {string} color
     * @returns {Array<{piece, move}>}
     */
    getAllMoves(board, rules, color) {
        const allMoves = [];
        const pieces = board.getPiecesByColor(color);

        for (const piece of pieces) {
            const validMoves = rules.getValidMoves(piece);
            for (const move of validMoves) {
                allMoves.push({ piece, move });
            }
        }

        return allMoves;
    }

    /**
     * Sắp xếp nước đi (Move Ordering) để alpha-beta pruning hiệu quả hơn
     * Ưu tiên: Ăn quân > Di chuyển đến vị trí tốt
     * @param {Array} moves
     * @param {Board} board
     */
    orderMoves(moves, board) {
        moves.sort((a, b) => {
            const capturedA = board.getPieceAt(a.move.row, a.move.col);
            const capturedB = board.getPieceAt(b.move.row, b.move.col);

            const scoreA = this.evaluator.quickEvaluateMove(
                a.piece,
                a.move.row,
                a.move.col,
                capturedA
            );

            const scoreB = this.evaluator.quickEvaluateMove(
                b.piece,
                b.move.row,
                b.move.col,
                capturedB
            );

            return scoreB - scoreA; // Cao đến thấp
        });
    }

    /**
     * Thay đổi độ khó (depth)
     * @param {number} depth
     */
    setDifficulty(depth) {
        this.maxDepth = Math.max(1, Math.min(5, depth));
        console.log(`🎮 Độ khó AI: Level ${this.maxDepth}`);
    }
}
