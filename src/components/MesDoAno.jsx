// Um mês no calendário do ano: nome, status, quanto já foi pago (barra) e os dias.
import { brl } from '../lib/regras.js';
import { cx, FUNDO, ROTULO, TEXTO } from '../lib/estilo.js';
import GradeDias from './GradeDias.jsx';

export default function MesDoAno({ mes, selecionado, onSelecionar, onDia }) {
  const c = mes.c, pct = c ? Math.min(100, (c.pago / (c.valor || 1)) * 100) : 0;
  return (
    <section aria-label={mes.nome}
      className={cx('flex h-64 min-h-0 flex-col gap-1.5 rounded-xl p-2 lg:h-auto', selecionado ? 'bg-surface ring-2 ring-primary' : 'hover:bg-white/60')}>
      <button type="button" onClick={onSelecionar} disabled={!c} aria-pressed={selecionado}
        className="flex items-baseline justify-between gap-2 rounded-lg px-1 text-left">
        <span className="font-display text-xl">{mes.nome}</span>
        {c && <span className={cx('text-xs font-semibold', TEXTO[mes.st])}>{ROTULO[mes.st]}</span>}
      </button>
      {c && (
        <div className="mx-1 h-1.5 overflow-hidden rounded-full bg-gray-300/70" role="img" aria-label={`Pago ${brl(c.pago)} de ${brl(c.valor)}`}>
          <div className={cx('h-full', FUNDO[mes.st])} style={{ width: `${pct}%` }} />
        </div>
      )}
      <GradeDias mes={mes} onDia={onDia} />
    </section>
  );
}
