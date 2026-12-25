'use strict';
// The result as a picture, and how it is shared.

/** The result as a picture to share: 1080 x 1350, laid out on 360 x 450. */
const LOGO_CUT = [['M2 62Q180 50 299 4Q180 58 2 62Z', 'shade'], ['M0 60Q180 42 300 2Q180 54 0 60Z', 'surface'], ['M0 60Q140 18 300 2Q170 46 0 60Z', 'slit']];
function drawCard({ title, note, score, stats, record, address }) {
  const card = document.createElement('canvas'), table = ctx, text = String(score);
  card.width = 1080; card.height = 1350; ctx = card.getContext('2d');
  try {
    ctx.scale(3, 3); ctx.fillStyle = COLOR.page; ctx.fillRect(0, 0, 360, 450);
    write(title, 180, 42, 26, 600, COLOR.ink); write(note, 180, 69, 16, 500, COLOR.dim);
    write(text, 180, 160, 160 * Math.min(1, 3 / text.length), 600, record ? COLOR.brand : COLOR.ink);
    const up = address ? 12 : 0;                  // the address needs a line of its own
    write(stats, 180, 248 - up / 2, 18, 500, COLOR.dim);
    for (const [kind, x, y, r, deg] of [['watermelon', 62, 318, 44, -24], ['orange', 142, 334, 32, 168], ['passionfruit', 216, 316, 31, 14], ['lime', 296, 330, 34, -30]])
      drawPiece(ART[kind].halves[0], x, y - up, r, deg * Math.PI / 180);
    if (address) {
      write(address, 180, 432, 15, 500, COLOR.dim); const wide = ctx.measureText(address).width;
      if (wide > 328) { ctx.fillStyle = COLOR.page; ctx.fillRect(0, 420, 360, 30); write(address, 180, 432, 15 * 328 / wide, 500, COLOR.dim); }
      ctx.translate(0, -up);
    }
    write('Zás', 180, 407, 56, 600, COLOR.ink);
    const w = ctx.measureText('Zás').width * 1.32; ctx.translate(180 - w / 2, 394); ctx.scale(w / 300, 23 / 64);
    for (const [d, color] of LOGO_CUT) { ctx.fillStyle = COLOR[color]; ctx.fill(new Path2D(d)); }
  } finally { ctx = table; }
  return card;
}

const count = (n, one, many) => `${number(n)} ${n === 1 ? one : many}`;
/** Where to play, once the game is published: a local copy has no address worth sharing. */
function address({ protocol, hostname, host, pathname } = location) {
  if (protocol !== 'https:' || hostname === 'localhost' || /^[\d.]+$|:/.test(hostname)) return '';
  return (host + pathname).replace(/index\.html$/, '').replace(/\/$/, '');
}
const shareCard = () => drawCard({ title: MODES[mode].name, note: beaten ? 'Novo recorde' : dayLabel(day), score, record: beaten, address: address(),
  stats: [count(fruits, 'fruta', 'frutas'), bestCombo && 'maior combo ' + bestCombo].filter(Boolean).join(', ') });
/** The button itself answers. */
function answerShare(text = 'Compartilhar', done = false) { $('shareText').textContent = text; $('share').classList.toggle('done', done); }
/** The picture goes to the phone's share menu; without one, to the clipboard; without that (a page with no https), to a file. */
async function share() {
  const name = `zas-${day}.png`, picture = new Promise((ok, no) => shareCard().toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
  let answer = 'Imagem copiada';
  try {
    const files = [new File([await picture], name, { type: 'image/png' })];
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture })]); }
    catch {
      const link = document.createElement('a'); link.href = URL.createObjectURL(files[0]); link.download = name; link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000); answer = 'Imagem salva';
    }
  } catch { answer = ''; }
  answerShare(answer || 'Não deu para compartilhar', !!answer); say($('shareText').textContent);
  clearTimeout(share.timer); share.timer = setTimeout(answerShare, 2200);
}
