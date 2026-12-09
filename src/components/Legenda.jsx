import { cx } from '../lib/estilo.js';
import { HOJE } from '../hooks/useAluguel.js';

const ITENS = [
  ['font-bold text-primary-strong ring-2 ring-primary ring-inset', 21, 'vencimento'],
  ['bg-success-strong font-bold text-white', 27, 'pagamento'],
  ['bg-danger/15', 25, 'dia em atraso'],
  ['outline-2 -outline-offset-2 outline-ink', +HOJE.slice(8), 'hoje'],
];

export default function Legenda({ className }) {
  return (
    <ul aria-label="Legenda do calendário" className={cx('flex flex-wrap gap-x-4 gap-y-2 text-xs', className)}>
      {ITENS.map(([cls, n, txt]) => (
        <li key={txt} className="flex items-center gap-2"><span aria-hidden className={cx('grid size-6 place-items-center rounded-md', cls)}>{n}</span>{txt}</li>
      ))}
    </ul>
  );
}
