import { PieceType } from './hnefataflBoard.js';
import { HnefataflEngine } from './hnefataflEngine.js';
import { HnefataflAI } from './hnefataflAI.js';
import { showDifficultyModal } from './difficultySelector.js';
import { showSideSelectionModal } from './sideSelector.js'; // 1. Impordime poolte valiku akna
import { HnefataflRenderer } from './hnefataflRenderer.js';
class HnefataflGame {
    constructor() {
        this.size = 11;
        this.currentPlayer = PieceType.Attacker;
        this.gameOver = false;
        this.winner = "";
        this.selectedPiece = null;
        this.isAiThinking = false;
        this.aiSide = PieceType.None;
        this.aiDifficulty = 3;
        this.isStepByStepMode = false;
        this.canvas = document.getElementById('hnefataflCanvas');
        if (!this.canvas) {
            console.error("Mängu canvast ei leitud!");
            return;
        }
        this.canvas.width = 550;
        this.canvas.height = 550;
        this.ctx = this.canvas.getContext('2d');
        this.engine = new HnefataflEngine(this.size);
        this.ai = new HnefataflAI();
        this.grid = this.engine.grid;
        this.renderer = new HnefataflRenderer(this.ctx, 50, this.size);
        this.setupInitialPieces();
        this.initEventListeners();
        this.render();
        setTimeout(() => {
            this.openWelcomeMenu();
        }, 100);
    }
    openWelcomeMenu() {
        showDifficultyModal((selectedDifficulty) => {
            this.aiDifficulty = selectedDifficulty;
            showSideSelectionModal((playerSide) => {
                this.aiSide = playerSide === PieceType.Attacker ? PieceType.Defender : PieceType.Attacker;
                this.setupInitialPieces();
                this.render();
                if (this.currentPlayer === this.aiSide && !this.isStepByStepMode) {
                    setTimeout(() => this.makeAIMove(), 600);
                }
            });
        });
    }
    setupInitialPieces() {
        this.engine.setupInitialPieces();
        this.grid = this.engine.grid;
        this.currentPlayer = PieceType.Attacker;
        this.gameOver = false;
        this.winner = "";
        this.selectedPiece = null;
        this.isAiThinking = false;
    }
    initEventListeners() {
        this.canvas.addEventListener('click', (e) => {
            if (this.gameOver || this.isAiThinking)
                return;
            const rect = this.canvas.getBoundingClientRect();
            const cellX = Math.floor((e.clientX - rect.left) / 50);
            const cellY = Math.floor((e.clientY - rect.top) / 50);
            this.tryMoveSelectedPiece(cellX, cellY);
        });
        const btnNextStep = document.getElementById('btnNextStep');
        if (btnNextStep) {
            btnNextStep.addEventListener('click', () => {
                if (this.currentPlayer === this.aiSide && !this.isAiThinking && !this.gameOver) {
                    this.makeAIMove();
                }
            });
        }
    }
    tryMoveSelectedPiece(x, y) {
        if (x < 0 || x >= this.size || y < 0 || y >= this.size)
            return;
        const piece = this.grid[x][y];
        if (this.selectedPiece === null) {
            if (piece === this.currentPlayer || (this.currentPlayer === PieceType.Defender && piece === PieceType.King)) {
                this.selectedPiece = [x, y];
            }
        }
        else {
            const [fx, fy] = this.selectedPiece;
            const legalMoves = this.engine.generateLegalMoves(this.currentPlayer);
            const isLegal = legalMoves.some(m => m.from[0] === fx && m.from[1] === fy && m.to[0] === x && m.to[1] === y);
            if (isLegal) {
                this.engine.movePiece(fx, fy, x, y);
                this.selectedPiece = null;
                const status = this.engine.checkGameOver();
                if (status.gameOver) {
                    this.gameOver = true;
                    this.winner = status.winner;
                    this.render();
                    setTimeout(() => this.openWelcomeMenu(), 4000);
                    return;
                }
                this.currentPlayer = this.currentPlayer === PieceType.Attacker ? PieceType.Defender : PieceType.Attacker;
                this.render();
                if (!this.isStepByStepMode && this.aiSide !== PieceType.None && this.currentPlayer === this.aiSide) {
                    setTimeout(() => this.makeAIMove(), 600);
                }
            }
            else {
                this.selectedPiece = (piece === this.currentPlayer || (this.currentPlayer === PieceType.Defender && piece === PieceType.King)) ? [x, y] : null;
            }
        }
        this.render();
    }
    async makeAIMove() {
        if (this.gameOver || this.isAiThinking)
            return;
        this.isAiThinking = true;
        this.render();
        try {
            const move = await this.ai.computeBestMove(this.engine, this.currentPlayer, this.aiDifficulty);
            if (move) {
                this.engine.movePiece(move.from[0], move.from[1], move.to[0], move.to[1]);
                const status = this.engine.checkGameOver();
                if (status.gameOver) {
                    this.gameOver = true;
                    this.winner = status.winner;
                    this.render();
                    setTimeout(() => this.openWelcomeMenu(), 4000);
                    return;
                }
                this.currentPlayer = this.currentPlayer === PieceType.Attacker ? PieceType.Defender : PieceType.Attacker;
            }
        }
        catch (error) {
            console.error("AI käigu tegemisel tekkis viga:", error);
        }
        finally {
            this.isAiThinking = false;
            this.render();
        }
    }
    isSpecialCell(x, y) {
        const last = this.size - 1;
        const mid = Math.floor(this.size / 2);
        return (x === 0 && y === 0) || (x === last && y === 0) || (x === 0 && y === last) || (x === last && y === last) || (x === mid && y === mid);
    }
    isThroneZoneCell(x, y) {
        const mid = Math.floor(this.size / 2);
        return (Math.abs(x - mid) <= 1 && y === mid) || (Math.abs(y - mid) <= 1 && x === mid);
    }
    render() {
        this.ctx.clearRect(0, 0, 550, 550);
        const cellSize = 50;
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                const px = x * cellSize;
                const py = y * cellSize;
                if (this.isThroneZoneCell(x, y) || (this.isSpecialCell(x, y) && x !== Math.floor(this.size / 2))) {
                    this.ctx.fillStyle = '#1b3252';
                }
                else {
                    this.ctx.fillStyle = (x + y) % 2 === 0 ? '#fcf8ee' : '#f4eedf';
                }
                this.ctx.fillRect(px, py, cellSize, cellSize);
                this.ctx.strokeStyle = '#181b21';
                this.ctx.lineWidth = 1.2;
                this.ctx.strokeRect(px, py, cellSize, cellSize);
                if (this.isSpecialCell(x, y)) {
                    this.renderer.drawSpecialCellDecorations(x, y, px, py);
                }
            }
        }
        this.ctx.strokeStyle = '#122238';
        this.ctx.lineWidth = 8;
        this.ctx.strokeRect(0, 0, 550, 550);
        if (this.selectedPiece) {
            const [sx, sy] = this.selectedPiece;
            this.ctx.fillStyle = "rgba(41, 128, 185, 0.22)";
            this.ctx.fillRect(sx * cellSize, sy * cellSize, cellSize, cellSize);
        }
        this.renderer.drawPieces(this.grid, this.selectedPiece);
        if (this.gameOver) {
            this.renderer.drawGameOverScreen(this.winner);
        }
        const statusText = document.getElementById('statusText');
        if (statusText) {
            if (this.isAiThinking) {
                statusText.innerHTML = `🤖 <i>Mõtlen käiku...</i>`;
            }
            else if (this.gameOver) {
                statusText.innerHTML = `<span style="color: #211458; font-weight:bold;">${this.winner}</span>`;
            }
            else {
                const reziimPrefix = this.isStepByStepMode ? "[SAMM-SAMMULT] " : "";
                statusText.innerHTML = `${reziimPrefix}Käigul on: <b>${this.currentPlayer === PieceType.Attacker ? '<span style="color: #d93829; font-weight:bold;">Ründaja (Punane)</span>' : '<span style="color: #1c1d1f; font-weight:bold;">Kaitsja (Must)</span>'}</b>`;
            }
        }
        const btnNextStep = document.getElementById('btnNextStep');
        if (btnNextStep) {
            if (this.isStepByStepMode && this.currentPlayer === this.aiSide && !this.gameOver && !this.isAiThinking) {
                btnNextStep.style.display = "inline-block";
            }
            else {
                btnNextStep.style.display = "none";
            }
        }
    }
}
window.addEventListener('DOMContentLoaded', () => { new HnefataflGame(); });
