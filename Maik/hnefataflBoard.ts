export enum PieceType {
  None = 0,
  Attacker = 1,
  Defender = 2,
  King = 3
}

export interface BoardConfig {
  canvasId: string;
  boardSize: number;
  cellSize: number;
}

export class HnefataflBoard {
  protected canvas: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  protected size: number;
  protected cellSize: number;

  constructor(config: BoardConfig) {
    const canvas = document.getElementById(config.canvasId) as HTMLCanvasElement;
    if (!canvas) throw new Error(`Canvas elementi id-ga ${config.canvasId} ei leitud.`);
    
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D konteksti loomine ebaõnnestus.');
    
    this.ctx = context;
    this.size = config.boardSize;
    this.cellSize = config.cellSize;

    // Seadistame canvase mõõdud
    this.canvas.width = this.size * this.cellSize;
    this.canvas.height = this.size * this.cellSize;
  }

  protected isSpecialCell(x: number, y: number): boolean {
    const last = this.size - 1;
    const mid = Math.floor(this.size / 2);
    
    return (x === 0 && y === 0) || 
           (x === last && y === 0) || 
           (x === 0 && y === last) || 
           (x === last && y === last) || 
           (x === mid && y === mid);
  }

  protected isCornerCell(x: number, y: number): boolean {
    const last = this.size - 1;
    return (x === 0 && y === 0) || 
           (x === last && y === 0) || 
           (x === 0 && y === last) || 
           (x === last && y === last);
  }

  protected isThroneCell(x: number, y: number): boolean {
    const mid = Math.floor(this.size / 2);
    return x === mid && y === mid;
  }

  public drawBoard(): void {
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
        } else {
          this.ctx.fillStyle = (x + y) % 2 === 0 ? '#d2b48c' : '#c19a6b';
          this.ctx.fillRect(px, py, this.cellSize, this.cellSize);
        }

        this.ctx.strokeStyle = '#5c4033';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(px, py, this.cellSize, this.cellSize);
      }
    }
  }

  public toPNG(): string {
    return this.canvas.toDataURL('image/png');
  }
}