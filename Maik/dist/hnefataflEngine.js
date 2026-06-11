import { PieceType } from './hnefataflBoard.js';
export class HnefataflEngine {
    constructor(size) {
        this.size = size;
        this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(PieceType.None));
        this.setupInitialPieces();
    }
    setupInitialPieces() {
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                this.grid[x][y] = PieceType.None;
            }
        }
        const mid = Math.floor(this.size / 2);
        this.grid[mid][mid] = PieceType.King;
        const defPositions = [
            [mid - 1, mid], [mid - 2, mid], [mid + 1, mid], [mid + 2, mid],
            [mid, mid - 1], [mid, mid - 2], [mid, mid + 1], [mid, mid + 2],
            [mid - 1, mid - 1], [mid - 1, mid + 1], [mid + 1, mid - 1], [mid + 1, mid + 1]
        ];
        for (const [x, y] of defPositions) {
            this.grid[x][y] = PieceType.Defender;
        }
        const attPositions = [
            [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [5, 1],
            [3, 10], [4, 10], [5, 10], [6, 10], [7, 10], [5, 9],
            [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 5],
            [10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [9, 5]
        ];
        for (const [x, y] of attPositions) {
            this.grid[x][y] = PieceType.Attacker;
        }
    }
    movePiece(fx, fy, tx, ty) {
        const piece = this.grid[fx][fy];
        this.grid[fx][fy] = PieceType.None;
        this.grid[tx][ty] = piece;
        this.checkCaptures(tx, ty);
    }
    isHostileFor(x, y, attackerSide) {
        if (x < 0 || x >= this.size || y < 0 || y >= this.size)
            return false;
        const piece = this.grid[x][y];
        if (this.isSpecialCell(x, y)) {
            return piece !== PieceType.King;
        }
        if (attackerSide === PieceType.Attacker) {
            return piece === PieceType.Defender || piece === PieceType.King;
        }
        if (attackerSide === PieceType.Defender || attackerSide === PieceType.King) {
            return piece === PieceType.Attacker;
        }
        return false;
    }
    checkCaptures(tx, ty) {
        const movedPiece = this.grid[tx][ty];
        if (movedPiece === PieceType.None)
            return;
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        for (const [dx, dy] of directions) {
            const victimX = tx + dx;
            const victimY = ty + dy;
            const neighborX = tx + dx * 2;
            const neighborY = ty + dy * 2;
            if (victimX < 0 || victimX >= this.size || victimY < 0 || victimY >= this.size)
                continue;
            const victimPiece = this.grid[victimX][victimY];
            if (victimPiece === PieceType.None)
                continue;
            if (victimPiece === PieceType.King)
                continue;
            if (movedPiece === PieceType.Attacker && victimPiece === PieceType.Attacker)
                continue;
            if ((movedPiece === PieceType.Defender || movedPiece === PieceType.King) && victimPiece === PieceType.Defender)
                continue;
            if (this.isHostileFor(neighborX, neighborY, victimPiece)) {
                this.grid[victimX][victimY] = PieceType.None;
            }
        }
    }
    checkGameOver() {
        let kingX = -1;
        let kingY = -1;
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                if (this.grid[x][y] === PieceType.King) {
                    kingX = x;
                    kingY = y;
                    break;
                }
            }
            if (kingX !== -1)
                break;
        }
        if (kingX === -1) {
            return { gameOver: true, winner: "Ründajate võit! Kuningas langes." };
        }
        if (this.isSpecialCell(kingX, kingY) && !this.isThroneCell(kingX, kingY)) {
            return { gameOver: true, winner: "Kaitsjate võit! Kuningas pääses." };
        }
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        let hostileBlocks = 0;
        for (const [dx, dy] of directions) {
            const nx = kingX + dx;
            const ny = kingY + dy;
            if (nx < 0 || nx >= this.size || ny < 0 || ny >= this.size) {
                hostileBlocks++;
            }
            else {
                const piece = this.grid[nx][ny];
                if (piece === PieceType.Attacker || this.isThroneCell(nx, ny)) {
                    hostileBlocks++;
                }
            }
        }
        if (hostileBlocks === 4) {
            return { gameOver: true, winner: "Ründajate võit! Kuningas piirati ümber." };
        }
        return { gameOver: false, winner: "" };
    }
    generateLegalMoves(player) {
        const moves = [];
        let idCounter = 1;
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                const piece = this.grid[x][y];
                if (player === PieceType.Attacker && piece !== PieceType.Attacker)
                    continue;
                if (player === PieceType.Defender && piece !== PieceType.Defender && piece !== PieceType.King)
                    continue;
                const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                for (const [dx, dy] of directions) {
                    let nx = x + dx;
                    let ny = y + dy;
                    while (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                        if (this.grid[nx][ny] !== PieceType.None)
                            break;
                        if (piece !== PieceType.King && this.isSpecialCell(nx, ny)) {
                            nx += dx;
                            ny += dy;
                            continue;
                        }
                        moves.push({
                            id: idCounter++,
                            from: [x, y],
                            to: [nx, ny],
                            description: `${piece === PieceType.King ? 'Kuningas' : player === PieceType.Attacker ? 'Ründaja' : 'Kaitsja'} [${x},${y}] -> [${nx},${ny}]`
                        });
                        nx += dx;
                        ny += dy;
                    }
                }
            }
        }
        return moves;
    }
    serializeGrid() {
        return this.grid.map(row => row.join(',')).join(';');
    }
    isSpecialCell(x, y) {
        const last = this.size - 1;
        const mid = Math.floor(this.size / 2);
        return (x === 0 && y === 0) || (x === last && y === 0) || (x === 0 && y === last) || (x === last && y === last) || (x === mid && y === mid);
    }
    isThroneCell(x, y) {
        const mid = Math.floor(this.size / 2);
        return x === mid && y === mid;
    }
}
