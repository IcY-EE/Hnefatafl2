import { PieceType } from './hnefataflBoard.js';
export class HnefataflAI {
    constructor() {
        this.apiKey = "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";
    }
    async computeBestMove(engine, aiSide, depth = 3) {
        if (!engine || typeof engine.generateLegalMoves !== 'function') {
            return null;
        }
        const rawMoves = engine.generateLegalMoves(aiSide);
        if (rawMoves.length === 0)
            return null;
        const legalMoves = this.analyzeAndTagMoves(rawMoves, engine, aiSide);
        if (!this.apiKey.startsWith("xai-") && !this.apiKey.startsWith("gsk_") || this.apiKey.trim() === "") {
            return this.getSmartLocalMove(legalMoves, depth);
        }
        let apiUrl = "";
        let modelName = "";
        if (this.apiKey.startsWith("xai-")) {
            apiUrl = "https://api.x.ai/v1/chat/completions";
            modelName = "grok-2";
        }
        else {
            apiUrl = "https://api.groq.com/openai/v1/chat/completions";
            modelName = "llama-3.1-8b-instant";
        }
        const sortedMoves = [...legalMoves].sort((a, b) => this.getMoveScore(b.description) - this.getMoveScore(a.description));
        const topMoves = sortedMoves.slice(0, 12);
        const compactBoard = engine.grid.map(row => row.join('')).join('');
        const compactMovesText = topMoves
            .map(m => `${m.id}:${m.from[0]},${m.from[1]}->${m.to[0]},${m.to[1]}(Score:${this.getMoveScore(m.description)})`)
            .join("|");
        try {
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: [
                        {
                            role: "system",
                            content: `Oled Hnefatafl (11x11 viikingite male) tark AI. Sinu eesmärk on valida parim käigu ID.\nKui mängid Kaitsjatega, on absoluutne prioriteet viia Kuningas (3) nurka (ruudud [0,0], [10,0], [0,10], [10,10]) või selle lähedale.\nLaud on esitatud 121 sümbolina (0=tühi, 1=Ründaja, 2=Kaitsja, 3=Kuningas).\n\nVasta rangelt vaid lühikeses JSON formaadis:\n{"selected_id":<number>}`
                        },
                        {
                            role: "user",
                            content: `B:${compactBoard}\nM:${compactMovesText}`
                        }
                    ],
                    temperature: 0.1,
                    max_tokens: 15,
                    response_format: { type: "json_object" }
                })
            });
            if (!response.ok) {
                const errorText = await response.text();
                console.error(`❌ API viga (Staatus ${response.status}):`, errorText);
                return this.getSmartLocalMove(legalMoves, depth);
            }
            const data = await response.json();
            if (!data || !data.choices || data.choices.length === 0) {
                return this.getSmartLocalMove(legalMoves, depth);
            }
            const content = data.choices[0].message?.content;
            if (!content)
                return this.getSmartLocalMove(legalMoves, depth);
            const aiReply = JSON.parse(content);
            const selectedId = aiReply.selected_id;
            const finalMove = legalMoves.find(m => m.id === selectedId);
            if (finalMove) {
                return { from: finalMove.from, to: finalMove.to };
            }
        }
        catch (e) {
            console.warn(`⚠️ Probleem API või parsimisega:`, e);
        }
        return this.getSmartLocalMove(legalMoves, depth);
    }
    getMoveScore(desc) {
        if (desc.includes("KUNINGAS_VÕIDAB"))
            return 10000;
        if (desc.includes("NURGA_POOLE_JOOKSMINE"))
            return 500; // Väga kõrge skoor, et kuningas jookseks nurga poole!
        if (desc.includes("KUNINGA_PIIRAMINE"))
            return 150;
        if (desc.includes("SÖÖMINE"))
            return 80;
        if (desc.includes("KAITSE_KUNINGAT"))
            return 60;
        if (desc.includes("TSENTRI_KONTROLL"))
            return 10;
        if (desc.includes("OHTLIK_POSIRTSIOON"))
            return -30;
        return 0;
    }
    analyzeAndTagMoves(moves, engine, aiSide) {
        const grid = engine.grid;
        const mid = Math.floor(engine.size / 2);
        const last = engine.size - 1;
        const corners = [[0, 0], [last, 0], [0, last], [last, last]];
        return moves.map(move => {
            const tags = [];
            const [fx, fy] = move.from;
            const [tx, ty] = move.to;
            const piece = grid[fx][fy];
            if (piece === PieceType.King) {
                const isCorner = corners.some(([cx, cy]) => cx === tx && cy === ty);
                if (isCorner) {
                    tags.push("KUNINGAS_VÕIDAB");
                }
                else {
                    let oldMinDist = Infinity;
                    let newMinDist = Infinity;
                    for (const [cx, cy] of corners) {
                        const oldDist = Math.abs(fx - cx) + Math.abs(fy - cy);
                        const newDist = Math.abs(tx - cx) + Math.abs(ty - cy);
                        if (oldDist < oldMinDist)
                            oldMinDist = oldDist;
                        if (newDist < newMinDist)
                            newMinDist = newDist;
                    }
                    if (newMinDist < oldMinDist) {
                        tags.push("NURGA_POOLE_JOOKSMINE");
                    }
                }
            }
            const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            for (const [dx, dy] of directions) {
                const nx = tx + dx;
                const ny = ty + dy;
                const hx = tx + dx * 2;
                const hy = ty + dy * 2;
                if (nx >= 0 && nx < engine.size && ny >= 0 && ny < engine.size) {
                    const target = grid[nx][ny];
                    if (target !== PieceType.None && target !== piece && !(piece === PieceType.King && target === PieceType.Defender)) {
                        if (hx >= 0 && hx < engine.size && hy >= 0 && hy < engine.size) {
                            const hostile = grid[hx][hy];
                            if (hostile === piece || engine.isSpecialCell(hx, hy)) {
                                tags.push("SÖÖMINE");
                            }
                        }
                    }
                }
            }
            if (aiSide === PieceType.Attacker) {
                for (const [dx, dy] of directions) {
                    const nx = tx + dx;
                    const ny = ty + dy;
                    if (nx >= 0 && nx < engine.size && ny >= 0 && ny < engine.size) {
                        if (grid[nx][ny] === PieceType.King)
                            tags.push("KUNINGA_PIIRAMINE");
                    }
                }
            }
            if (aiSide === PieceType.Defender && piece !== PieceType.King) {
                if (Math.abs(tx - mid) <= 2 && Math.abs(ty - mid) <= 2) {
                    tags.push("KAITSE_KUNINGAT");
                }
            }
            if (tx >= 3 && tx <= 7 && ty >= 3 && ty <= 7) {
                tags.push("TSENTRI_KONTROLL");
            }
            const tagsText = tags.length > 0 ? ` [${tags.join(", ")}]` : "";
            return { ...move, description: `${move.description}${tagsText}` };
        });
    }
    getSmartLocalMove(legalMoves, depth) {
        const sortedMoves = [...legalMoves];
        sortedMoves.sort((a, b) => this.getMoveScore(b.description) - this.getMoveScore(a.description));
        if (depth === 4)
            return { from: sortedMoves[0].from, to: sortedMoves[0].to };
        const luckyMoves = sortedMoves.slice(0, Math.min(3, sortedMoves.length));
        const finalMove = luckyMoves[Math.floor(Math.random() * luckyMoves.length)];
        return { from: finalMove.from, to: finalMove.to };
    }
}
