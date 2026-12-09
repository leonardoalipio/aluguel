// O mês escolhido contado numa frase, com o card editável logo abaixo.
import { br, brl } from '../lib/regras.js';
import ResumoMes from './ResumoMes.jsx';
import StatusBadge from './StatusBadge.jsx';

const frase = ({ c, st, at, nome }) => ({
  pago: `${nome} foi quitado em ${br(c.quitadoEm || c.venc)}${at ? `, com ${at} dias de atraso.` : ', em dia.'}`,
  parcial: `${nome} recebeu ${brl(c.pago)} de ${brl(c.valor)}. Faltam ${brl(c.valor - c.pago)}.`,
  atrasado: `${nome} venceu em ${br(c.venc)} e ainda não teve pagamento.`,
  futuro: `${nome} vence em ${br(c.venc)}: ${brl(c.valor)}.`,
})[st];

export default function HistoriaMes({ mes, acoes, onVoltar }) {
  return <>
    <button type="button" onClick={onVoltar} className="self-start rounded-lg px-2 py-1 -ml-2 text-sm text-white/90 underline underline-offset-4 hover:bg-white/10">
      Ver o ano todo
    </button>
    <h1 className="font-display text-4xl leading-tight text-balance">{frase(mes)}</h1>
    <StatusBadge st={mes.st} className="self-start" />
    <div className="rounded-xl bg-surface p-4 text-ink"><ResumoMes c={mes.c} acoes={acoes} /></div>
    <p className="text-sm text-white/90">Para lançar ou corrigir um pagamento, clique no dia dele no calendário.</p>
  </>;
}
