import { cx, FUNDO, ROTULO } from '../lib/estilo.js';

export default function StatusBadge({ st, className }) {
  return <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold text-white', FUNDO[st], className)}>{ROTULO[st]}</span>;
}
