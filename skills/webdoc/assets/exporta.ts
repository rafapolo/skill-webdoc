#!/usr/bin/env bun
/* Exporta o tour para MP4, fora da web: o filme roda de verdade num Chromium sem tela, a imagem
   sai do screencast do DevTools (quadro a quadro, com o horário de cada um) e o som sai da própria
   saída do Web Audio (som.fluxo() → MediaRecorder). O ffmpeg junta os dois em H.264 + AAC.

   Tudo em tempo real e de uma vez: a música é agendada pelo relógio do áudio, então só uma
   passada ao vivo mantém imagem e som juntos, e as transições de CSS (legenda, faixas) andam
   no tempo certo.

     bun exporta.ts http://localhost:8000/ [--lang pt] [--saida tour.mp4] [--tamanho 1920x1080] [--fps 30] [--max-mb 80] [--com-controles]
     --tamanho 1080x1920   versão vertical (reels, stories): o layout do celular, se o site tiver
     bun exporta.ts --web gravado.mp4 [--saida web.mp4] [--max-mb 80]   só recomprime um MP4 que já existe

   O MP4 sai pronto para a web: H.264 high, yuv420p, AAC 128 kbps, +faststart, em duas passadas, com a
   taxa no teto de qualidade da resolução (~0,1 bit por pixel por quadro) e nunca acima de --max-mb.
   Antes disso, a gravação vira um mestre quase sem perda, num diretório temporário.

   Precisa do ffmpeg (brew install ffmpeg · apt install ffmpeg) e do chromium do Playwright
   (bunx playwright install chromium; nunca channel:"chrome"). A página expõe window.tour e window.som. */
import { chromium } from "playwright";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2), opc = (k: string, d: string) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const url = args.find((a) => /^(https?|file):/.test(a));
const maxMB = +opc("max-mb", "80");
if (Bun.spawnSync(["ffmpeg", "-version"]).exitCode !== 0) { console.error("falta o ffmpeg: brew install ffmpeg (macOS) ou apt install ffmpeg (Linux)"); process.exit(1); }

const sonda = (arq: string) => {
  const o = JSON.parse(Bun.spawnSync(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", arq]).stdout.toString());
  const [n, d] = o.streams[0].r_frame_rate.split("/").map(Number);
  return { w: o.streams[0].width as number, h: o.streams[0].height as number, fps: n / (d || 1), dur: +o.format.duration };
};
/* mestre → MP4 para a web, abaixo de maxMB. Duas passadas acertam o tamanho; a taxa é a menor entre
   o teto de qualidade (0,1 bit/pixel/quadro: ~6,2 Mbps em 1080p30, mais que isso não se vê) e o
   orçamento (maxMB, com 4% de folga para o contêiner, menos o áudio). */
function paraWeb(mestre: string, saida: string, dir: string) {
  const { w, h, fps: f, dur } = sonda(mestre), audio = 128;
  const teto = Math.round(w * h * f * 0.1 / 1000), orcamento = Math.floor(maxMB * 8000 * 0.96 / dur) - audio;
  const kbps = Math.min(teto, orcamento);
  if (kbps < 800) console.warn(`aviso: ${kbps} kbps para ${w}×${h} em ${dur.toFixed(0)} s sai borrado; suba --max-mb ou baixe --tamanho`);
  const log = join(dir, "x264"), v = ["-vf", "scale=out_range=tv,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-profile:v", "high",
    "-b:v", `${kbps}k`, "-maxrate", `${Math.round(kbps * 1.5)}k`, "-bufsize", `${kbps * 2}k`, "-g", String(Math.round(f * 2)), "-passlogfile", log];
  for (const [passo, fim] of [["1", ["-an", "-f", "mp4", "/dev/null"]], ["2", ["-c:a", "aac", "-b:a", `${audio}k`, "-ar", "48000", "-ac", "2", "-movflags", "+faststart", saida]]] as const) {
    const ff = Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error", "-i", mestre, ...v, "-pass", passo, ...fim]);
    if (ff.exitCode !== 0) throw new Error(`ffmpeg (passada ${passo}) falhou:\n` + ff.stderr.toString());
  }
  const mb = Bun.file(saida).size / 1e6;
  console.log(`${saida}: ${sonda(saida).dur.toFixed(1)} s, ${w}×${h}, ${kbps} kbps, ${mb.toFixed(1)} MB (teto ${maxMB} MB)`);
  if (mb > maxMB) throw new Error(`saiu com ${mb.toFixed(1)} MB, acima de ${maxMB}`);
}

if (args.includes("--web")) {   // só recomprimir um MP4 que já existe
  const ent = args[args.indexOf("--web") + 1], tmpW = mkdtempSync(join(tmpdir(), "webdoc-"));
  try { paraWeb(ent, opc("saida", ent.replace(/\.mp4$/, "") + "-web.mp4"), tmpW); } finally { rmSync(tmpW, { recursive: true, force: true }); }
  process.exit(0);
}
if (!url) { console.error("uso: bun exporta.ts <url do site> [--lang pt] [--saida tour.mp4] [--tamanho 1920x1080] [--fps 30] [--max-mb 80]\n     bun exporta.ts --web gravado.mp4 [--saida web.mp4] [--max-mb 80]"); process.exit(1); }
const lang = opc("lang", "pt"), saida = opc("saida", `tour-${lang}.mp4`), fps = +opc("fps", "30");
const [W, H] = opc("tamanho", "1920x1080").split("x").map(Number);

const tmp = mkdtempSync(join(tmpdir(), "webdoc-"));
// sem gesto de verdade num navegador sem tela: libera o áudio e mantém o relógio andando
// e com a placa de vídeo: em software (o padrão sem tela), um mapa WebGL em 1920×1080 anda abaixo de 1 quadro/s e o filme atrasa
const gpu = process.platform === "darwin" ? ["--use-angle=metal"] : process.platform === "win32" ? ["--use-angle=d3d11"] : ["--use-angle=vulkan", "--enable-features=Vulkan"];
const nav = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", ...gpu] });
try {
  const ctx = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: "block" });
  const pg = await ctx.newPage(), erros: string[] = [];
  pg.on("pageerror", (e) => erros.push(e.message));
  const u = new URL(url); u.searchParams.set("tour", lang);
  await pg.goto(u.toString());
  await pg.waitForFunction("window.tour && window.som", null, { timeout: 120_000 });
  if (await pg.evaluate("!!window.tour.invalido")) throw new Error("roteiro inválido: o tour está fora do ar nesta página");
  await pg.waitForSelector("#tour-comeca", { state: "visible", timeout: 60_000 });
  await pg.evaluate("localStorage.clear()");   // som ligado, mesmo que o ♪ tenha sido desligado antes
  await pg.waitForTimeout(1500);                // mapa assentado antes do primeiro quadro

  // imagem: cada quadro do screencast vai para o disco com o seu horário
  const cdp = await ctx.newCDPSession(pg), quadros: { arq: string; t: number }[] = [];
  let gravando = false;
  cdp.on("Page.screencastFrame", async (f) => {
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (!gravando) return;
    const arq = join(tmp, `q${String(quadros.length).padStart(6, "0")}.jpg`);
    writeFileSync(arq, Buffer.from(f.data, "base64"));
    quadros.push({ arq, t: f.metadata.timestamp! });
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });

  // filme limpo: sem botões, foco, barra e contagem (--com-controles os mantém)
  if (!args.includes("--com-controles")) await pg.addStyleTag({ content: "#tour-botoes, #tour-prog, #tour-resta { display: none !important; } #tour *:focus { outline: none !important; box-shadow: none !important; }" });
  // som: a saída do motor, gravada na página; o fim do filme encerra as duas gravações
  await pg.click("#tour-comeca");
  gravando = true;
  await pg.evaluate(`new Promise((ok, erro) => {
    const t0 = performance.now(), espera = () => {
      const f = window.som.fluxo();
      if (f) {
        const rec = new MediaRecorder(f, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 }), partes = [];
        rec.ondataavailable = e => partes.push(e.data);
        rec.onstop = () => { window.__audio = new Blob(partes, { type: 'audio/webm' }); };
        rec.start(1000); window.__rec = rec; return ok();
      }
      if (performance.now() - t0 > 5000) return erro(new Error('som.fluxo() não apareceu: o som não começou'));
      requestAnimationFrame(espera);
    };
    espera();
  })`);
  const total = await pg.evaluate("window.tour.total()") as number;
  const fpsReal = await pg.evaluate(`new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 1000 ? requestAnimationFrame(f) : ok(n); }; requestAnimationFrame(f); })`) as number;
  if (fpsReal < 20) console.warn(`\naviso: a página roda a ${fpsReal} quadros/s; abaixo de ~20 o filme sai engasgado (sem GPU? tente um --tamanho menor)`);
  process.stdout.write(`gravando ${Math.round(total / 1000)} s em ${W}×${H}… `);
  await pg.waitForFunction("!window.tour.ativo()", null, { timeout: total + 60_000, polling: 250 });
  await pg.waitForTimeout(1800);                // a cadência final e a saída das faixas
  gravando = false;
  await cdp.send("Page.stopScreencast");
  const audio = await pg.evaluate(`new Promise(ok => { window.__rec.stop(); const v = () => window.__audio ? window.__audio.arrayBuffer().then(b => ok(Array.from(new Uint8Array(b)))) : setTimeout(v, 50); v(); })`) as number[];
  writeFileSync(join(tmp, "som.webm"), Uint8Array.from(audio));
  if (erros.length) throw new Error("erro na página durante o filme:\n" + erros.join("\n"));
  if (quadros.length < 2) throw new Error("o screencast não mandou quadros");

  // o screencast só manda quadro quando a tela muda: cada um dura até o próximo, e o ffmpeg fecha em fps fixos
  const lista = quadros.map((q, i) => `file '${q.arq}'\nduration ${((quadros[i + 1]?.t ?? q.t + 1 / fps) - q.t).toFixed(4)}`).join("\n") + `\nfile '${quadros.at(-1)!.arq}'\n`;
  writeFileSync(join(tmp, "quadros.txt"), lista);
  console.log(`${quadros.length} quadros; montando com o ffmpeg…`);
  const mestre = join(tmp, "mestre.mp4");
  const ff = Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", join(tmp, "quadros.txt"), "-i", join(tmp, "som.webm"),
    "-vf", `fps=${fps},scale=${W}:${H}:flags=lanczos,format=yuv420p`,
    "-c:v", "libx264", "-preset", "fast", "-crf", "12",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", mestre]);
  if (ff.exitCode !== 0) throw new Error("ffmpeg falhou:\n" + ff.stderr.toString());
  paraWeb(mestre, saida, tmp);
} finally {
  await nav.close();
  rmSync(tmp, { recursive: true, force: true });
}
