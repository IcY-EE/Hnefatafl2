import { PieceType } from './hnefataflBoard.js';
export class HnefataflRenderer {
    constructor(ctx, cellSize, size) {
        this.ctx = ctx;
        this.cellSize = cellSize;
        this.size = size;
    }
    drawPieces(grid, selectedPiece) {
        const size = this.size;
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                const piece = grid[x][y];
                if (piece === PieceType.None)
                    continue;
                const cx = x * this.cellSize + this.cellSize / 2;
                const cy = y * this.cellSize + this.cellSize / 2;
                const r = this.cellSize * 0.36;
                const isSelected = selectedPiece && selectedPiece[0] === x && selectedPiece[1] === y;
                this.ctx.save();
                if (isSelected) {
                    this.ctx.shadowBlur = 12;
                    this.ctx.shadowColor = '#2980b9';
                }
                if (piece === PieceType.Attacker) {
                    this.ctx.fillStyle = '#b83b30';
                    this.ctx.strokeStyle = '#7d221a';
                }
                else if (piece === PieceType.Defender) {
                    this.ctx.fillStyle = '#2c3e50';
                    this.ctx.strokeStyle = '#1a252f';
                }
                else if (piece === PieceType.King) {
                    this.ctx.fillStyle = '#f5f0e1';
                    this.ctx.strokeStyle = '#34495e';
                }
                this.ctx.lineWidth = 2.5;
                this.ctx.beginPath();
                this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
                if (piece === PieceType.King) {
                    this.ctx.shadowBlur = 0;
                    this.ctx.fillStyle = '#d4af37';
                    this.ctx.strokeStyle = '#aa8416';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(cx - 10, cy + 8);
                    this.ctx.lineTo(cx - 12, cy - 4);
                    this.ctx.lineTo(cx - 5, cy + 1);
                    this.ctx.lineTo(cx, cy - 10);
                    this.ctx.lineTo(cx + 5, cy + 1);
                    this.ctx.lineTo(cx + 12, cy - 4);
                    this.ctx.lineTo(cx + 10, cy + 8);
                    this.ctx.closePath();
                    this.ctx.fill();
                    this.ctx.stroke();
                    this.ctx.fillStyle = '#34495e';
                    this.ctx.beginPath();
                    this.ctx.arc(cx, cy + 4, 2, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                this.ctx.restore();
            }
        }
    }
    drawSpecialCellDecorations(x, y, px, py) {
        const w = this.cellSize;
        const mid = Math.floor(this.size / 2);
        const pad = 10;
        this.ctx.save();
        this.ctx.shadowBlur = 0;
        if (x === mid && y === mid) {
            this.ctx.strokeStyle = '#cda231';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(px + pad, py + pad, w - pad * 2, w - pad * 2);
            this.ctx.fillStyle = '#cda231';
            this.ctx.beginPath();
            this.ctx.arc(px + w / 2, py + w / 2, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }
        else {
            this.ctx.strokeStyle = '#cda231';
            this.ctx.lineWidth = 2.5;
            this.ctx.beginPath();
            this.ctx.moveTo(px + pad, py + pad);
            this.ctx.lineTo(px + w - pad, py + w - pad);
            this.ctx.moveTo(px + w - pad, py + pad);
            this.ctx.lineTo(px + pad, py + w - pad);
            this.ctx.stroke();
        }
        this.ctx.restore();
    }
    drawGameOverScreen(winner) {
        const w = this.ctx.canvas.width;
        const h = this.ctx.canvas.height;
        this.ctx.save();
        this.ctx.shadowColor = 'transparent';
        this.ctx.fillStyle = "rgba(18, 34, 56, 0.85)";
        this.ctx.fillRect(0, 0, w, h);
        this.ctx.fillStyle = "#ffffff";
        this.ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(winner, w / 2, h / 2 - 15);
        this.ctx.fillStyle = "#cda231";
        this.ctx.font = "14px 'Segoe UI', Arial, sans-serif";
        this.ctx.fillText("Alustame uut mängu ...", w / 2, h / 2 + 25);
        this.ctx.restore();
    }
}
