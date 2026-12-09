// Card do mês (exemplo-card.png). O saldo acumulado é editável: a diferença vira acréscimo (juros) do mês.
import { Fragment } from 'react';
import { linhasMes, status } from '../lib/regras.js';
import { campo, cx } from '../lib/estilo.js';
import { HOJE } from '../hooks/useAluguel.js';

export default function ResumoMes({ c, acoes }) {
  const s = c.saldo, st = status(c, HOJE), atual = +s.toFixed(2);
  const salvar = e => { const v = e.target.value; if (v !== '' && +v !== atual) acoes.salvarSaldo(c.ref, +v, atual); };
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
      {linhasMes(c, HOJE).slice(0, -1).map(([rot, cor, ...vals]) => (
        <Fragment key={rot}>
          <dt className="text-gray-600">{rot}</dt>
          <dd className={cx('text-right tabular-nums', cor === 'ruim' && 'font-bold text-danger', cor === 'bom' && 'text-success-strong')}>
            {vals.map((v, i) => <div key={i}>{v}</div>)}
          </dd>
        </Fragment>
      ))}
      <dt className="self-center text-gray-600"><label htmlFor={`saldo-${c.ref}`}>Saldo acumulado</label></dt>
      <dd className={cx('flex items-center justify-end gap-2', s > 0.004 ? 'font-bold text-danger' : 'text-success-strong')}>
        {s > 0.004 ? 'deve' : s < -0.004 ? 'crédito' : 'zerado'}{st === 'futuro' && ' (se não pagar)'}
        <input id={`saldo-${c.ref}`} key={atual} defaultValue={atual.toFixed(2)} type="number" step="0.01"
          title="Mude para lançar acréscimo (juros); negativo = crédito" onBlur={salvar} onKeyDown={e => e.key === 'Enter' && e.target.blur()}
          className={cx(campo, 'w-28 text-right font-normal tabular-nums')} />
      </dd>
    </dl>
  );
}
