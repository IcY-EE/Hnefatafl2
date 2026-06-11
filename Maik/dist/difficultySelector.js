export var Difficulty;
(function (Difficulty) {
    Difficulty[Difficulty["Easy"] = 1] = "Easy";
    Difficulty[Difficulty["Medium"] = 3] = "Medium";
    Difficulty[Difficulty["Hard"] = 4] = "Hard";
})(Difficulty || (Difficulty = {}));
export function showDifficultyModal(onSelect) {
    let modal = document.getElementById('difficulty-modal');
    if (modal)
        modal.remove();
    modal = document.createElement('div');
    modal.id = 'difficulty-modal';
    Object.assign(modal.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '95%',
        maxWidth: '440px',
        maxHeight: '90vh',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        padding: '25px 30px',
        boxSizing: 'border-box',
        zIndex: '9999',
        fontFamily: '"Segoe UI", Arial, sans-serif',
        color: '#1a1c23',
        borderRadius: '12px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
        border: '2px solid #122238',
        alignItems: 'center'
    });
    const title = document.createElement('h2');
    title.innerText = '⚔️ VIIKINGITE HNEFATAFL';
    Object.assign(title.style, {
        color: '#122238',
        margin: '0 0 5px 0',
        fontSize: '20px',
        fontWeight: '700',
        letterSpacing: '0.5px',
        textAlign: 'center'
    });
    modal.appendChild(title);
    const subTitle = document.createElement('p');
    subTitle.innerText = 'Iidne põhjamaade lahingumäng ruudulisel väljal';
    Object.assign(subTitle.style, {
        margin: '0 0 15px 0',
        fontStyle: 'italic',
        color: '#5d6475',
        fontSize: '13px',
        textAlign: 'center'
    });
    modal.appendChild(subTitle);
    const guideContainer = document.createElement('div');
    Object.assign(guideContainer.style, {
        textAlign: 'left',
        background: '#fdfbf7',
        padding: '15px',
        borderRadius: '8px',
        border: '1px solid #e6dfd1',
        marginBottom: '20px',
        fontSize: '13px',
        lineHeight: '1.5',
        maxHeight: '250px',
        overflowY: 'auto'
    });
    guideContainer.innerHTML = `
    <b style="color: #122238; display: block; margin-bottom: 10px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">🪓 KUIDAS MÄNGIDA?</b>
    
    Tere tulemast viikingite lahinguväljale! See ei ole tavaline male – siin on osapooled mässitud põnevasse piiramisrõngasse ja ründajad alustavad alati esimesena.<br><br>

    <b style="color: #2980b9;">🛡️ KAITSJAD (Mustad nupud keskel):</b><br>
    Sinu ülesanne on kaitsta laua keskel asuvat kuningas Jarlit (👑). 
    * <b>Kuidas võita?</b> Juhi kuningas Jarl turvaliselt ühte <b>neljast nurgaruudust</b>. Kui ta sinna jõuab, on kaitsjad lahingu võitnud!<br><br>

    <b style="color: #c0392b;">🪓 RÜNDAJAD (Punased nupud äärtes):</b><br>
    Teid on arvuliselt rohkem ja te piirate lauda äärtest, et valitseja troonilt tõugata.
    * <b>Kuidas võita?</b> Teie ainus eesmärk on kuningas Jarl vangi võtta. Selleks tuleb tema nupp <b>kõigist neljast küljest</b> oma nuppudega sisse piirata! (vastu seina surumisel piisab kolmest)<br><br>

    <b style="color: #1a1c23; display: block; margin-bottom: 5px;">👣 KÄIKUDE TEGEMINE:</b>
    * Kõik nupud liiguvad nagu vanker males: otse (ette, taha, vasakule, paremale) mistahes arv vabu ruute.
    * Teistest nuppudest üle hüpata ei tohi.
    * Laua keskmine ruut (troon) ja neli nurgaruutu on erilised – sinna tohib astuda <b>ainult Jarl</b>!<br><br>

    <b style="color: #1a1c23; display: block; margin-bottom: 5px;">💥 VASTASE SÖÖMINE (VANGISTAMINE):</b>
    * Vastase nupu laualt eemaldamiseks tuleb see võtta <b>oma kahe nupuga pihtide vahele</b> (kas vasakult-paremalt, ülevalt-alt, vastu nurgaruutu või trooni).
    * <b>Kaval nipp:</b> Kui astud oma nupuga vabatahtlikult kahe vastase vahele, siis sinu nuppu ei sööda – lõks töötab vaid siis, kui vastane teeb vajaliku käigu!
  `;
    modal.appendChild(guideContainer);
    const btnStart = document.createElement('button');
    btnStart.className = 'modal-btn';
    btnStart.innerText = 'Alusta lahingut!';
    Object.assign(btnStart.style, {
        backgroundColor: '#122238',
        color: '#ffffff',
        border: 'none',
        padding: '12px 24px',
        fontSize: '15px',
        fontWeight: 'bold',
        borderRadius: '6px',
        cursor: 'pointer',
        width: '100%',
        transition: 'background-color 0.2s'
    });
    btnStart.onmouseover = () => btnStart.style.backgroundColor = '#1b3252';
    btnStart.onmouseout = () => btnStart.style.backgroundColor = '#122238';
    btnStart.onclick = () => {
        modal.remove();
        onSelect(Difficulty.Medium);
    };
    modal.appendChild(btnStart);
    document.body.appendChild(modal);
}
