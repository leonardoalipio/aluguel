// Dias do mês; a grade tem sempre 6 linhas, que encolhem para caber na altura disponível.
import { brl } from '../lib/regras.js';
import { cx } from '../lib/estilo.js';

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const dica = d => [d.venc && 'vencimento', ...d.pags.map(p => `pago ${brl(p.valor)}${p.obs ? ', ' + p.obs : ''}`), d.atraso && 'em atraso', d.hoje && 'hoje'].filter(Boolean).join('; ');

export default function GradeDias({ mes, onDia }) {
  if (!mes.c) return <p className="m-auto text-xs text-gray-600">Antes do início do controle</p>;
  return (
    <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-[auto_repeat(6,minmax(0,1fr))] gap-0.5 text-center">
      {SEMANA.map((s, i) => <span key={i} aria-hidden className="pb-0.5 text-[10px] font-medium text-gray-600">{s}</span>)}
      {Array.from({ length: mes.inicio }, (_, i) => <span key={'v' + i} />)}
      {mes.dias.map(d => {
        const t = dica(d);
        return (
          <button key={d.d} type="button" onClick={() => onDia(d.data)} title={t} aria-label={`${d.d} de ${mes.nome}${t ? ': ' + t : ''}`}
            className={cx('grid min-h-0 place-items-center rounded-md text-xs leading-none tabular-nums',
              d.pags.length ? 'bg-success-strong font-bold text-white hover:bg-success' : d.atraso ? 'bg-danger/15 hover:bg-danger/25' : 'hover:bg-gray-200/70',
              d.venc && 'font-bold ring-2 ring-primary ring-inset', d.venc && !d.pags.length && 'text-primary-strong',
              d.hoje && 'outline-2 -outline-offset-2 outline-ink')}>
            {d.d}
          </button>
        );
      })}
    </div>
  );
}
