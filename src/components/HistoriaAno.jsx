// A situação de hoje contada numa frase, e o ano em prosa.
import { brl } from '../lib/regras.js';
import Plano from './Plano.jsx';

const hojePorExtenso = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

function fraseHoje(saldo) {
  if (saldo > 0.004) return `Hoje, ${hojePorExtenso}, o inquilino deve ${brl(saldo)}.`;
  if (saldo < -0.004) return `Hoje, ${hojePorExtenso}, o inquilino tem ${brl(-saldo)} de crédito.`;
  return `Hoje, ${hojePorExtenso}, o aluguel está em dia.`;
}

export default function HistoriaAno({ ano, resumo: r, calc }) {
  return <>
    <h1 className="font-display text-4xl leading-tight text-balance">{fraseHoje(r.saldoHoje)}</h1>
    <p className="max-w-prose text-base leading-relaxed text-white/90">
      Em {ano}, {r.quitados} de 12 meses foram quitados, com atraso médio de {r.media.toFixed(1).replace('.', ',')} dias
      nos {r.vencidos} meses que já venceram. Entraram {brl(r.pagoAno)} no ano e {brl(r.pagoTotal)} desde o início.
      Até hoje foram cobrados {brl(r.devidoHoje)}, contando {brl(r.debitoInicial)} que ficaram do ano anterior.
    </p>
    <details className="group rounded-xl bg-surface text-ink">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 font-semibold hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
        Planejar o próximo pagamento
        <span aria-hidden className="transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="px-4 pb-4"><Plano calc={calc} /></div>
    </details>
  </>;
}
