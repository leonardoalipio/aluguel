// Classes compartilhadas e o significado das cores de status.
export const cx = (...c) => c.filter(Boolean).join(' ');

export const ROTULO = { pago: 'Pago', parcial: 'Parcial', atrasado: 'Em aberto', futuro: 'A vencer' };
export const FUNDO = { pago: 'bg-success-strong', parcial: 'bg-warning-strong', atrasado: 'bg-danger', futuro: 'bg-gray-500' };
export const TEXTO = { pago: 'text-success-strong', parcial: 'text-warning-strong', atrasado: 'text-danger', futuro: 'text-gray-600' };

export const botao = 'rounded-lg border border-gray-300 bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:bg-gray-100 active:bg-gray-200';
export const botaoPrimario = 'rounded-lg bg-primary-strong px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-strong/90 active:bg-caneta';
export const campo = 'rounded-lg border border-gray-300 bg-surface px-2 py-1 text-sm text-ink';
