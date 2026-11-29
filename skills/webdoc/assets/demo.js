/* Demo e gabarito do adaptador: um mapa de pontos inventados em canvas 2D. Dados FALSOS, só para testar o motor. */
(() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const pontos = Array.from({ length: 1234 }, (_, i) => ({ x: Math.sin(i * 12.9) * 500, y: Math.cos(i * 4.7) * 300, v: (i * 37) % 100 }));
  const ano = Array.from({ length: 24 }, (_, i) => 10 + i * i);
  let cam = { c: [0, 0], esc: 1, rumo: 0 }, camada = false, maos = true;
  const bt = document.getElementById('btCamada'), cont = document.getElementById('cliques');
  function desenha() {
    const r = devicePixelRatio || 1; cv.width = innerWidth * r; cv.height = innerHeight * r;
    g.scale(r, r); g.translate(innerWidth / 2, innerHeight / 2); g.rotate(cam.rumo * Math.PI / 180); g.scale(cam.esc, cam.esc); g.translate(-cam.c[0], -cam.c[1]);
    g.fillStyle = camada ? '#d9a441' : '#5f8f8a';
    for (const p of pontos) { g.beginPath(); g.arc(p.x, p.y, 1 + p.v / 40, 0, 7); g.fill(); }
  }
  const poeCamada = on => { camada = on; bt.setAttribute('aria-pressed', on); desenha(); };
  bt.onclick = () => poeCamada(!camada);
  addEventListener('resize', desenha);
  // gestos do site, que o tour precisa travar
  addEventListener('click', () => { cont.textContent = +cont.textContent + 1; });
  addEventListener('wheel', e => { cam = { ...cam, esc: cam.esc * (e.deltaY < 0 ? 1.1 : 0.9) }; desenha(); });
  addEventListener('pointermove', e => { if (e.buttons) { cam = { ...cam, c: [cam.c[0] - e.movementX, cam.c[1]] }; desenha(); } });
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') { cam = { ...cam, c: [cam.c[0] + 50, 0] }; desenha(); } });

  const roteiro = [
    { id: 'abertura', camera: { c: [0, 0], esc: 0.9, rumo: 0 }, deriva: { esc: 1.15 }, kicker: { pt: 'Demo · dados falsos', en: 'Demo · fake data' },
      frase: { pt: '{pontos} pontos, um por um.', en: '{pontos} dots, one by one.' }, som: { raiz: 0, fato: { valor: 'pontos', min: 10, max: 10000, escala: 'log' } } },
    { id: 'giro', camada: true, camera: { c: [200, 80], esc: 3, rumo: 40 }, arco: { esc: -0.6 }, deriva: { rumo: 60 }, kicker: { pt: 'Um quarto', en: 'A quarter' },
      frase: { pt: 'Só {altos} passam de três quartos da escala: {parte|1}% do total.', en: 'Only {altos} pass three quarters of the scale: {parte|1}% of the total.' }, som: { raiz: -5, fato: { valor: 'parte', min: 0, max: 100 } } },
    { id: 'serie', camera: { c: [0, 0], esc: 1, rumo: 0 }, kicker: { pt: 'Série', en: 'Series' },
      frase: { pt: 'A curva dos anos vira melodia até 2025.', en: 'The curve of the years becomes a melody up to 2025.' }, som: { raiz: 0, fato: { serie: 'ano', ms: 3500 } } },
  ];
  const adaptador = {
    valores: () => { const a = pontos.filter(p => p.v >= 75).length; return { pontos: pontos.length, altos: a, parte: 100 * a / pontos.length, ano }; },
    camera: { ler: () => ({ ...cam }), por: c => { cam = { ...c }; desenha(); }, angulares: ['rumo'], logaritmicas: ['esc'],
      sinais: c => ({ perto: Math.max(0, Math.min(1, Math.log(c.esc) / Math.log(4))), incl: 0.3, rumo: c.rumo * Math.PI / 180, pos: [c.c[0] * c.esc / innerWidth, c.c[1] * c.esc / innerWidth] }) },
    elementos: () => {
      const r = cam.rumo * Math.PI / 180, els = [];
      for (let i = 0; i < pontos.length; i++) {
        const p = pontos[i], dx = (p.x - cam.c[0]) * cam.esc, dy = (p.y - cam.c[1]) * cam.esc;
        const x = (dx * Math.cos(r) - dy * Math.sin(r)) / (innerWidth / 2), y = (dx * Math.sin(r) + dy * Math.cos(r)) / innerHeight + 0.5;
        if (Math.abs(x) <= 1 && y >= 0 && y <= 1) els.push({ classe: p.v >= 75 ? 'alto' : 'baixo', x, y, peso: 1 + p.v / 50, id: i });
      }
      return els;
    },
    aplicar: c => poeCamada(!!c.camada),
    estado: { salvar: () => ({ cam: { ...cam }, camada }), restaurar: (s, { fim }) => { if (!fim) cam = { ...s.cam }; poeCamada(s.camada); } },
    maos: on => { maos = on; },
  };
  const tema = {   // tema de exemplo: cada projeto faz o seu
    raizHz: 196, escala: [0, 2, 4, 7, 9], bpm: 84, sala: 3,
    passo(K, { t, n, cam, raiz, cam01, vista }) {
      if (n % 8 === 0 || (n % 2 === 0 && vista.densidade + cam.vel > 0.9)) K.golpe(t, (0.2 + cam.vel * 0.4) * (0.2 + 0.8 * cam01.ritmo), { pan: Math.max(-0.7, Math.min(0.7, cam.giro / 2)) });
      if (n % 16 === 0) K.nota(K.hz(raiz, -1), t, 1.2, 0.7 * cam01.baixo + 0.01, { tipo: 'sine' });
    },
    vozes: {
      alto: (K, { t, freq, v, pan }) => K.nota(freq * 2, t, 0.9, v, { pan, brilho: 6 }),
      baixo: (K, { t, freq, v, pan }) => K.nota(freq, t, 0.5, v, { pan, brilho: 2 }),
    },
    cena(K, { t, i, raiz }) { K.sino(K.hz(raiz), t, 0.6); if (i) K.sopro(t, 1.6, 0.5); },
    fato(K, { t, v, freq }) { K.nota(freq, t, 0.5 + v * 1.2, 0.5 + v * 0.5, { brilho: 5 }); K.nota(freq * 2, t + 0.05, 0.6, 0.25); },
    cadencia(K, { t }) { [4, 2, 1, 0].forEach((g, i) => K.nota(K.hz(K.grau(g), 1), t + i * 0.3, 0.8, 0.6)); K.sino(K.hz(0, -1), t + 1.2, 1); return 1.4; },
  };
  desenha();
  const som = window.som = criaSom({ chave: 'demo-som', tema });
  const tour = window.tour = criaTour({ roteiro, adaptador, som });
  document.getElementById('btTour').hidden = !!tour.invalido;
  document.getElementById('btTour').onclick = () => tour.iniciar();
  window.__estado = () => JSON.stringify({ cam, camada, maos, inertes: document.querySelectorAll('[inert]').length });
  window.__roteiro = roteiro;
  window.__camera = c => { cam = { ...c }; desenha(); };
})();
