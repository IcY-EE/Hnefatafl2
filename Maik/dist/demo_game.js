// demo_game.ts
import { PieceType } from './hnefataflBoard.js';
import { HnefataflEngine } from './hnefataflEngine.js';
import { HnefataflAI } from './hnefataflAI.js';
export class HnefataflDemo {
    constructor(size, onRender, onGameOver) {
        this.isDemoRunning = false;
        this.intervalId = null;
        this.moveCount = 0;
        this.maxMoves = 50; // Targa AI puhul on 50 käiku paras pikkus, et lahing laheneks
        this.engine = new HnefataflEngine(size);
        this.ai = new HnefataflAI();
        this.onRenderCallback = onRender;
        this.onGameOverCallback = onGameOver;
    }
    start() {
        if (this.isDemoRunning)
            return;
        this.isDemoRunning = true;
        this.moveCount = 0;
        this.engine.setupInitialPieces();
        this.engine.currentPlayer = PieceType.Attacker;
        console.log("%c[DEMO] Targa ja taktikalise AI näidismäng alustatud!", "color: #ffaa00; font-weight: bold;");
        this.onRenderCallback();
        // Käivitame tsükli. Kuna sügavam mõtlemine võtab natuke aega, siis 400ms pausi on ideaalne sujuva tempo hoidmiseks
        this.intervalId = setInterval(async () => {
            await this.step();
        }, 400);
    }
    stop() {
        this.isDemoRunning = false;
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        console.log("[DEMO] Näidismäng peatatud.");
    }
    getEngine() {
        return this.engine;
    }
    isRunning() {
        return this.isDemoRunning;
    }
    async step() {
        if (!this.isDemoRunning)
            return;
        const currentSide = this.engine.currentPlayer || PieceType.Attacker;
        // UUENDE: Muutsime raskusastme 1 pealt 3 peale (Normaalne tase).
        // Nüüd arvutab AI kombinatsioone ette ja teeb ilusaid, edasijõudnud käike!
        const bestMove = await this.ai.computeBestMove(this.engine, currentSide, 3);
        if (bestMove) {
            this.engine.movePiece(bestMove.from[0], bestMove.from[1], bestMove.to[0], bestMove.to[1]);
            this.moveCount++;
            const status = this.engine.checkGameOver();
            if (status.gameOver) {
                this.stop();
                this.onRenderCallback();
                this.onGameOverCallback(status.winner);
                return;
            }
            if (this.moveCount >= this.maxMoves) {
                this.stop();
                this.onRenderCallback();
                this.onGameOverCallback("VIIGILINE LÕPP (Mängijad tammuvad paigal)");
                return;
            }
            this.engine.currentPlayer = currentSide === PieceType.Attacker ? PieceType.Defender : PieceType.Attacker;
            this.onRenderCallback();
        }
        else {
            this.stop();
            this.onGameOverCallback("MÄNG LÕPPES (Käigud said otsa!)");
        }
    }
}
