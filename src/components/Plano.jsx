// Pagar o próximo mês em dia (opção A) ou junto com o seguinte, com multa e juros (opção B).
import { useState } from 'react';
import { MESES, br, brl, iso, dias, encargos } from '../lib/regras.js';
import { campo, cx } from '../lib/estilo.js';
import { HOJE } from '../hooks/useAluguel.js';

export default function Plano({ calc }) {
  const [p, setP] = useState({ multa: 2, juros: 1, novoDia: 10 });
  const { cobs, saldoHoje } = calc;
  const i = cobs.findIndex(c => c.ref !== 'anterior' && c.venc >= HOJE);
  const prox = cobs[i], seg = cobs[i + 1];
  if (!prox || !seg) return <p className="text-sm text-gray-600">Não há próximos vencimentos para planejar.</p>;
  const [py, pm] = prox.ref.split('-').map(Number), [sy, sm] = seg.ref.split('-').map(Number);
  const dataB = iso(sy, sm, Math.min(p.novoDia, new Date(sy, sm, 0).getDate()));
  const e = encargos(prox.valor, prox.venc, dataB, p.multa, p.juros);
  const saldoTxt = saldoHoje > 0.004 ? `+ saldo vencido ${brl(saldoHoje)}` : saldoHoje < -0.004 ? `− crédito ${brl(-saldoHoje)}` : '';
  const totalA = prox.valor + saldoHoje, totalB = saldoHoje + prox.valor + e.total + seg.valor;
  const num = (nome, rotulo, extra) => (
    <label className="flex flex-col gap-1 text-xs text-gray-600">{rotulo}
      <input type="number" value={p[nome]} onChange={ev => setP({ ...p, [nome]: +ev.target.value || 0 })} className={cx(campo, 'w-24')} {...extra} />
    </label>
  );
  return (
    <div className="flex flex-col gap-3 text-sm text-ink">
      <p>Aluguel de {MESES[pm - 1]}/{py}.</p>
      <div className="flex flex-wrap gap-3">
        {num('multa', 'Multa %', { step: 0.1, min: 0 })}
        {num('juros', 'Juros % ao mês', { step: 0.1, min: 0 })}
        {num('novoDia', 'Novo dia de vencimento', { min: 1, max: 31 })}
      </div>
      <div className="border-l-4 border-success pl-3">
        <h4 className="font-semibold">Opção A: pagar {MESES[pm - 1]} em {br(prox.venc)}, sem juros</h4>
        <p>Aluguel {brl(prox.valor)} {saldoTxt}</p>
        <p className="font-display text-2xl text-success-strong">{brl(totalA)}</p>
        <p className="text-xs text-gray-600">Depois, {MESES[sm - 1]} vence em {br(dataB)} normalmente ({brl(seg.valor)}).</p>
      </div>
      <div className="border-l-4 border-danger pl-3">
        <h4 className="font-semibold">Opção B: pagar {MESES[pm - 1]} junto com {MESES[sm - 1]} em {br(dataB)}</h4>
        <p>{MESES[pm - 1]} {brl(prox.valor)} + multa {brl(e.multa)} + juros {e.dias} dias {brl(e.juros)} = {brl(prox.valor + e.total)}</p>
        <p>{MESES[sm - 1]} {brl(seg.valor)} {saldoTxt}</p>
        <p className="font-display text-2xl text-danger">{brl(totalB)}</p>
        <p className="text-xs text-gray-600">Paga {brl(e.total)} a mais e precisa de {brl(totalB)} de uma vez, {dias(prox.venc, dataB)} dias depois. Juros só sobre {MESES[pm - 1]}, não sobre o saldo antigo.</p>
      </div>
      <p className="text-xs text-gray-600">Para planejar {sy}: avance para {sy}, clique em qualquer dia de {MESES[sm - 1]}, mude o dia para {p.novoDia} e marque “aplicar aos meses seguintes”.</p>
    </div>
  );
}
