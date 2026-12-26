// Converte o controle (Gamepad API) nas teclas que o emulador ja entende.
// Os codigos "Key1".."Key0" sao os que o InputProviderEmscripten compara.
const BOTOES: { [botao: number]: string } = {
  0: 'KeyZ', 1: 'KeyX', 2: 'KeyA', 3: 'KeyS', 4: 'Key1', 5: 'Key8', 6: 'Key2', 7: 'Key9',
  8: 'Backspace', 9: 'Enter', 10: 'Key3', 11: 'Key0',
  12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight'
};

export default function startGamepadKeys(onButtons: (text: string) => void) {
  const apertadas = new Set<string>();
  let ultimo = '';
  const enviar = (code: string, baixo: boolean) => {
    const alvo = document.getElementById('outputCanvas');
    if (alvo) alvo.dispatchEvent(new KeyboardEvent(baixo ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  };
  const timer = window.setInterval(() => {
    const agora = new Set<string>();
    const texto: string[] = [];
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    const g = pads.find((p) => p && p.connected);
    if (g) {
      const usados: number[] = [];
      g.buttons.forEach((b, i) => {
        if (b.pressed) {
          usados.push(i);
          if (BOTOES[i]) agora.add(BOTOES[i]);
        }
      });
      const [x = 0, y = 0] = g.axes;
      if (x < -0.5) agora.add('KeyF');
      if (x > 0.5) agora.add('KeyH');
      if (y < -0.5) agora.add('KeyT');
      if (y > 0.5) agora.add('KeyG');
      texto.push('Controle: ' + g.id.slice(0, 40), 'botoes: ' + (usados.join(', ') || '-'));
    }
    const resumo = texto.join(' | ') || 'Controle: ligue e aperte um botao';
    if (resumo !== ultimo) {
      ultimo = resumo;
      onButtons(resumo);
    }
    agora.forEach((c) => {
      if (!apertadas.has(c)) {
        apertadas.add(c);
        enviar(c, true);
      }
    });
    Array.from(apertadas).forEach((c) => {
      if (!agora.has(c)) {
        apertadas.delete(c);
        enviar(c, false);
      }
    });
  }, 4);
  return () => window.clearInterval(timer);
}
