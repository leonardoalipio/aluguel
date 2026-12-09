// Dados da API + ações (salvar mês, pagamentos, saldo) + tudo que a tela do ano precisa já calculado.
import { useCallback, useEffect, useState } from 'react';
import { MESES, iso, pad, somaDias, calcular, cfgMes, fimAtraso, status, atraso } from '../lib/regras.js';

const d0 = new Date();
export const HOJE = iso(d0.getFullYear(), d0.getMonth() + 1, d0.getDate());

async function api(metodo, url, corpo) {
  const r = await fetch(url, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { alert(j.erro || 'Erro'); throw new Error(j.erro); }
  return j;
}

export function useAluguel() {
  const [dados, setDados] = useState(null);
  const [ano, setAno] = useState(d0.getFullYear());
  const carregar = useCallback(async () => setDados(await api('GET', '/api/dados')), []);
  useEffect(() => { carregar(); }, [carregar]);

  const acoes = {
    // Vencimento (dia e valor) do mês da data; "seguintes" aplica até dezembro.
    async salvarMes(data, dia, valor, seguintes) {
      const [y, m] = data.split('-').map(Number);
      for (let k = m; k <= (seguintes ? 12 : m); k++) {
        const ref = `${y}-${pad(k)}`;
        await api('PUT', '/api/meses', { ref, dia, valor, ajuste: cfgMes(dados, ref).ajuste || 0 });
      }
      await carregar();
    },
    async salvarPag(id, corpo) {
      await api(id ? 'PUT' : 'POST', id ? `/api/pagamentos/${id}` : '/api/pagamentos', corpo);
      await carregar();
    },
    async excluirPag(id) {
      if (!confirm('Excluir este pagamento?')) return;
      await api('DELETE', `/api/pagamentos/${id}`);
      await carregar();
    },
    // Novo saldo digitado -> a diferença vira acréscimo (juros) do mês.
    async salvarSaldo(ref, novo, atual) {
      const cfg = cfgMes(dados, ref), ajuste = (cfg.ajuste || 0) + (novo - atual);
      await api('PUT', '/api/meses', { ref, dia: cfg.dia, valor: cfg.valor, ajuste: Math.round(ajuste * 100) / 100 });
      await carregar();
    },
  };

  if (!dados) return { dados };
  const calc = calcular(dados, Math.max(ano, +HOJE.slice(0, 4) + 1), HOJE);
  return { dados, ano, setAno, calc, acoes, meses: montarMeses(dados, calc.cobs, ano), resumo: montarResumo(dados, calc, ano) };
}

// Os 12 meses do ano com a cobrança (c, pode faltar antes do início) e o estado de cada dia.
function montarMeses(dados, cobs, ano) {
  const porData = {};
  dados.pagamentos.forEach(p => (porData[p.data] ||= []).push(p));
  const emAtraso = new Set();
  for (const c of cobs) {
    if (c.ref === 'anterior') continue;
    for (let d = somaDias(c.venc, 1), fim = fimAtraso(c, HOJE); d <= fim; d = somaDias(d, 1)) emAtraso.add(d);
  }
  const porRef = Object.fromEntries(cobs.map(c => [c.ref, c]));
  return MESES.map((nome, i) => {
    const m = i + 1, c = porRef[`${ano}-${pad(m)}`];
    const dias = Array.from({ length: new Date(ano, m, 0).getDate() }, (_, k) => {
      const data = iso(ano, m, k + 1), pags = porData[data] || [];
      return { d: k + 1, data, pags, pago: pags.reduce((s, p) => s + p.valor, 0), venc: data === c?.venc, atraso: emAtraso.has(data), hoje: data === HOJE };
    });
    return { m, nome, c, dias, inicio: new Date(ano, m - 1, 1).getDay(), st: c && status(c, HOJE), at: c ? atraso(c, HOJE) : 0 };
  });
}

function montarResumo(dados, { cobs, devidoHoje, pagoTotal, saldoHoje }, ano) {
  const doAno = cobs.filter(c => c.ref.startsWith(ano + '-'));
  const vencidos = doAno.filter(c => c.venc <= HOJE);
  return {
    saldoHoje, devidoHoje, pagoTotal,
    pagoAno: dados.pagamentos.filter(p => p.data.startsWith(ano + '-')).reduce((s, p) => s + p.valor, 0),
    quitados: doAno.filter(c => c.quitadoEm).length,
    vencidos: vencidos.length,
    media: vencidos.length ? vencidos.reduce((s, c) => s + atraso(c, HOJE), 0) / vencidos.length : 0,
    debitoInicial: +dados.config.debito_inicial,
  };
}
