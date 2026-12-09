// Regras do aluguel (funções puras), testadas em regras.test.js (npm test).
export const pad = n => String(n).padStart(2, '0');
export const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`; // m de 1 a 12
export const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const somaDias = (a, n) => new Date(Date.parse(a) + n * 864e5).toISOString().slice(0, 10);
export const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const br = d => d.split('-').reverse().join('/');
export const ROTULO = { pago: 'Pago', parcial: 'Parcial', atrasado: 'Em aberto', futuro: 'A vencer' };
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export function cfgMes(dados, ref) {
  return dados.meses[ref] || { dia: +dados.config.dia_padrao, valor: +dados.config.valor_padrao, ajuste: 0 };
}

// Uma cobrança por mês, de config.inicio até dezembro de ateAno, mais o débito do ano anterior.
export function cobrancas(dados, ateAno) {
  const lista = [];
  let [y, m] = dados.config.inicio.split('-').map(Number);
  if (+dados.config.debito_inicial) lista.push({ ref: 'anterior', venc: iso(y - 1, 12, 31), valor: +dados.config.debito_inicial });
  for (; y <= ateAno; m === 12 ? (m = 1, y++) : m++) {
    const ref = `${y}-${pad(m)}`, c = cfgMes(dados, ref);
    lista.push({ ref, venc: iso(y, m, Math.min(c.dia, new Date(y, m, 0).getDate())), valor: c.valor, ajuste: c.ajuste || 0 });
  }
  return lista;
}

const fimDoMes = ref => { const [y, m] = ref.split('-').map(Number); return iso(y, m, new Date(y, m, 0).getDate()); };

// Cada pagamento conta só para o seu mês de referência; o que faltar (ou sobrar) e o acréscimo do mês vão para o saldo acumulado.
export function porMes(cobs, pags) {
  let saldo = 0;
  return cobs.map(c => {
    const meus = pags.filter(p => (p.ref || p.data.slice(0, 7)) === c.ref).sort((a, b) => a.data.localeCompare(b.data));
    let pago = 0, quitadoEm = null;
    for (const p of meus) { pago += p.valor; if (!quitadoEm && pago >= c.valor - 0.004) quitadoEm = p.data; }
    saldo += c.valor + (c.ajuste || 0) - pago;
    return { ...c, pago, quitadoEm, pagamentos: meus, saldo };
  });
}

// Não quitado: conta o atraso só até o fim do mês; depois disso a falta já está no saldo acumulado.
export const fimAtraso = (c, hoje) => c.quitadoEm || (c.venc < hoje ? [hoje, fimDoMes(c.ref)].sort()[0] : c.venc);
export const atraso = (c, hoje) => c.ref === 'anterior' ? 0 : Math.max(0, dias(c.venc, fimAtraso(c, hoje)));
export const status = (c, hoje) => c.quitadoEm ? 'pago' : c.pago > 0 ? 'parcial' : c.venc < hoje ? 'atrasado' : 'futuro';

// Encargos de atraso: multa fixa + juros de mora pro rata die (30 dias = 1 mês).
export function encargos(valor, venc, dataPag, multaPct, jurosPctMes) {
  const d = dias(venc, dataPag);
  if (d <= 0) return { dias: 0, multa: 0, juros: 0, total: 0 };
  const multa = valor * multaPct / 100, juros = valor * jurosPctMes / 100 * d / 30;
  return { dias: d, multa, juros, total: multa + juros };
}

export function calcular(dados, ateAno, hoje) {
  const cobs = porMes(cobrancas(dados, ateAno), dados.pagamentos);
  const devidoHoje = cobs.filter(c => c.venc <= hoje).reduce((s, c) => s + c.valor + (c.ajuste || 0), 0);
  const pagoTotal = dados.pagamentos.reduce((s, p) => s + p.valor, 0);
  return { cobs, devidoHoje, pagoTotal, saldoHoje: devidoHoje - pagoTotal };
}

// Linhas do resumo do mês: [rótulo, cor ('ruim' | 'bom' | ''), ...valores]. Usadas no card, no relatório e na imagem.
export function linhasMes(c, hoje) {
  const st = status(c, hoje), at = atraso(c, hoje), falta = c.valor - c.pago, s = c.saldo;
  return [
    ['Aluguel', '', `${brl(c.valor)} · vence ${br(c.venc)}`],
    ['Pagamentos', '', ...(c.pagamentos.length ? c.pagamentos.map(p => `${br(p.data)} ${brl(p.valor)}`) : ['—'])],
    ['Pago no mês', '', brl(c.pago)],
    falta < -0.004 ? ['Pago a mais', 'bom', brl(-falta)] : ['Falta', falta > 0.004 && st !== 'futuro' ? 'ruim' : '', brl(falta)],
    ['Atraso', at ? 'ruim' : '', at ? `${at} dias${c.quitadoEm ? ` (quitado ${br(c.quitadoEm)})` : ' — não quitado'}` : st === 'futuro' ? '—' : 'em dia'],
    ...(c.ajuste ? [['Acréscimo (juros)', 'ruim', `${c.ajuste > 0 ? '+' : '−'} ${brl(Math.abs(c.ajuste))}`]] : []),
    ['Saldo acumulado', s > 0.004 ? 'ruim' : 'bom', `${s > 0.004 ? `deve ${brl(s)}` : s < -0.004 ? `crédito ${brl(-s)}` : 'zerado'}${st === 'futuro' ? ' (se não pagar)' : ''}`],
  ];
}

// Texto (markdown) com o resumo de cada mês do ano.
export function relatorio(cobs, ano, hoje) {
  const partes = [`# Relatório do aluguel ${ano}`];
  for (const c of cobs.filter(x => x.ref.startsWith(ano + '-')))
    partes.push(`### ${MESES[+c.ref.slice(5) - 1]}\n` + linhasMes(c, hoje).map(([k, , ...v]) => `${k}\n${v.map(x => '    ' + x).join('\n')}`).join('\n'));
  return partes.join('\n\n') + '\n';
}

// Desenha os cards de resumo dos meses lado a lado (4 por linha) num <canvas>.
export function desenharCards(cv, cobs, ano, hoje) {
  const COLS = 4, W = 320, GAP = 16, PAD = 16, LH = 20, ROT = 118, ESC = 2, TOPO = 56;
  const COR = { pago: '#15803D', parcial: '#B45309', atrasado: '#DC2626', futuro: '#6B7280', ruim: '#DC2626', bom: '#15803D', '': '#111827' };
  const FONTE = 'Inter, system-ui, sans-serif';
  const ctx = cv.getContext('2d');
  const meses = cobs.filter(c => c.ref.startsWith(ano + '-'));
  const quebra = (txt, max) => {
    const out = [];
    let l = '';
    for (const w of txt.split(' ')) { const t = l ? l + ' ' + w : w; if (l && ctx.measureText(t).width > max) { out.push(l); l = w; } else l = t; }
    return [...out, l];
  };
  // Mede (desenhar = false) ou desenha um card; devolve a altura.
  function card(c, x, y, desenhar, alturaFixa) {
    const st = status(c, hoje);
    if (desenhar) {
      ctx.fillStyle = COR[st]; ctx.beginPath(); ctx.roundRect(x, y, W, alturaFixa, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y + 6, W, alturaFixa - 6, [0, 0, 8, 8]); ctx.fill();
      ctx.fillStyle = COR['']; ctx.font = `bold 20px ${FONTE}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(MESES[+c.ref.slice(5) - 1], x + PAD, y + 6 + PAD + 12);
      ctx.font = `bold 12px ${FONTE}`;
      const bw = ctx.measureText(ROTULO[st]).width + 18;
      ctx.fillStyle = COR[st]; ctx.beginPath(); ctx.roundRect(x + W - PAD - bw, y + 6 + PAD + 1, bw, 22, 11); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(ROTULO[st], x + W - PAD - bw / 2, y + 6 + PAD + 12);
      ctx.fillStyle = '#e5e7eb'; ctx.fillRect(x + PAD, y + 6 + PAD + 36, W - 2 * PAD, 1);
    }
    let yy = y + 6 + PAD + 46;
    for (const [rot, cor, ...vals] of linhasMes(c, hoje)) {
      ctx.font = `${cor === 'ruim' ? 'bold ' : ''}14px ${FONTE}`;
      const linhas = vals.flatMap(v => quebra(v, W - 2 * PAD - ROT));
      if (desenhar) {
        ctx.textBaseline = 'top'; ctx.textAlign = 'right'; ctx.fillStyle = COR[cor];
        linhas.forEach((l, i) => ctx.fillText(l, x + W - PAD, yy + i * LH));
        ctx.font = `14px ${FONTE}`; ctx.textAlign = 'left'; ctx.fillStyle = '#4B5563';
        ctx.fillText(rot, x + PAD, yy);
      }
      yy += linhas.length * LH + 4;
    }
    return yy - y + PAD - 4;
  }
  const alturas = meses.map(c => card(c, 0, 0, false));
  const linhasGrade = [];
  for (let i = 0; i < meses.length; i += COLS) linhasGrade.push(Math.max(...alturas.slice(i, i + COLS)));
  const largura = COLS * W + (COLS + 1) * GAP, altura = TOPO + linhasGrade.reduce((s, h) => s + h + GAP, GAP);
  cv.width = largura * ESC; cv.height = altura * ESC; // redimensionar zera o contexto
  ctx.scale(ESC, ESC);
  ctx.fillStyle = '#F9FAFB'; ctx.fillRect(0, 0, largura, altura);
  ctx.fillStyle = COR['']; ctx.font = `bold 24px ${FONTE}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`Aluguel ${ano}`, GAP, GAP + TOPO / 2);
  let y = GAP + TOPO;
  linhasGrade.forEach((h, r) => {
    meses.slice(r * COLS, r * COLS + COLS).forEach((c, k) => card(c, GAP + k * (W + GAP), y, true, h));
    y += h + GAP;
  });
  return cv;
}
