export var PieceType;
(function (PieceType) {
    PieceType[PieceType["None"] = 0] = "None";
    PieceType[PieceType["Attacker"] = 1] = "Attacker";
    PieceType[PieceType["Defender"] = 2] = "Defender";
    PieceType[PieceType["King"] = 3] = "King";
})(PieceType || (PieceType = {}));
export class HnefataflBoard {
    constructor(config) {
        const canvas = document.getElementById(config.canvasId);
        if (!canvas)
            throw new Error(`Canvas elementi id-ga ${config.canvasId} ei leitud.`);
        this.canvas = canvas;
        const context = canvas.getContext('2d');
        if (!context)
            throw new Error('2D konteksti loomine ebaõnnestus.');
        this.ctx = context;
        this.size = config.boardSize;
        this.cellSize = config.cellSize;
        // Seadistame canvase mõõdud
        this.canvas.width = this.size * this.cellSize;
        this.canvas.height = this.size * this.cellSize;
    }
    isSpecialCell(x, y) {
        const last = this.size - 1;
        const mid = Math.floor(this.size / 2);
        return (x === 0 && y === 0) ||
            (x === last && y === 0) ||
            (x === 0 && y === last) ||
            (x === last && y === last) ||
            (x === mid && y === mid);
    }
    isCornerCell(x, y) {
        const last = this.size - 1;
        return (x === 0 && y === 0) ||
            (x === last && y === 0) ||
            (x === 0 && y === last) ||
            (x === last && y === last);
    }
    isThroneCell(x, y) {
        const mid = Math.floor(this.size / 2);
        return x === mid && y === mid;
    }
    drawBoard() {
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                const px = x * this.cellSize;
                const py = y * this.cellSize;
                if (this.isSpecialCell(x, y)) {
                    this.ctx.fillStyle = '#2c3e50';
                    this.ctx.fillRect(px, py, this.cellSize, this.cellSize);
                    this.ctx.strokeStyle = '#e74c3c';
                    this.ctx.lineWidth = 2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(px + 4, py + 4);
                    this.ctx.lineTo(px + this.cellSize - 4, py + this.cellSize - 4);
                    this.ctx.moveTo(px + this.cellSize - 4, py + 4);
                    this.ctx.lineTo(px + 4, py + this.cellSize - 4);
                    this.ctx.stroke();
                }
                else {
                    this.ctx.fillStyle = (x + y) % 2 === 0 ? '#d2b48c' : '#c19a6b';
                    this.ctx.fillRect(px, py, this.cellSize, this.cellSize);
                }
                this.ctx.strokeStyle = '#5c4033';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(px, py, this.cellSize, this.cellSize);
            }
        }
    }
    toPNG() {
        return this.canvas.toDataURL('image/png');
    }
}
