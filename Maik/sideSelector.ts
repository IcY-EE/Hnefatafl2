import { PieceType } from './hnefataflBoard.js';

export function showSideSelectionModal(onSideSelected: (side: PieceType) => void): void {
  const modal = document.createElement('div');
  modal.style.position = 'fixed';
  modal.style.top = '0';
  modal.style.left = '0';
  modal.style.width = '100vw';
  modal.style.height = '100vh';
  modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
  modal.style.display = 'flex';
  modal.style.justifyContent = 'center';
  modal.style.alignItems = 'center';
  modal.style.zIndex = '1000';

  const box = document.createElement('div');
  box.style.background = '#2c3e50';
  box.style.padding = '30px';
  box.style.borderRadius = '10px';
  box.style.border = '2px solid #ffd700';
  box.style.textAlign = 'center';
  box.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';

  const title = document.createElement('h2');
  title.innerText = 'Vali oma pool, Viiking!';
  title.style.color = '#ffd700';
  title.style.margin = '0 0 20px 0';
  title.style.fontFamily = 'Arial, sans-serif';
  box.appendChild(title);

  const styleButton = (btn: HTMLButtonElement, bg: string, text: string) => {
    btn.style.background = bg;
    btn.style.color = text;
    btn.style.border = 'none';
    btn.style.padding = '12px 24px';
    btn.style.margin = '10px';
    btn.style.fontSize = '16px';
    btn.style.fontWeight = 'bold';
    btn.style.cursor = 'pointer';
    btn.style.borderRadius = '5px';
    btn.style.transition = 'transform 0.1s';
    btn.onmouseover = () => btn.style.transform = 'scale(1.05)';
    btn.onmouseout = () => btn.style.transform = 'scale(1)';
  };

  const btnAttacker = document.createElement('button');
  btnAttacker.innerText = 'Ründajad (Punased) - Esimene käik';
  styleButton(btnAttacker, '#8b0000', '#fff');
  btnAttacker.onclick = () => {
    document.body.removeChild(modal);
    onSideSelected(PieceType.Attacker);
  };

  const btnDefender = document.createElement('button');
  btnDefender.innerText = 'Kaitsjad (Valged) - Teine käik';
  styleButton(btnDefender, '#f5f5dc', '#333');
  btnDefender.onclick = () => {
    document.body.removeChild(modal);
    onSideSelected(PieceType.Defender);
  };

  const br = document.createElement('br');

  box.appendChild(btnAttacker);
  box.appendChild(br);
  box.appendChild(btnDefender);
  modal.appendChild(box);
  document.body.appendChild(modal);
}