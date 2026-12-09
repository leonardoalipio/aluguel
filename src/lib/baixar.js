// Downloads gerados no navegador: relatório (.md) e imagem dos cards (.png).
import { calcular, desenharCards, relatorio } from './regras.js';
import { HOJE } from '../hooks/useAluguel.js';

function baixar(blob, nome) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nome });
  a.click();
  URL.revokeObjectURL(a.href);
}

export const textoRelatorio = (dados, ano) => relatorio(calcular(dados, ano, HOJE).cobs, ano, HOJE);
export const baixarRelatorio = (texto, ano) => baixar(new Blob([texto], { type: 'text/markdown' }), `relatorio-aluguel-${ano}.md`);

export function baixarImagem(dados, ano) {
  desenharCards(document.createElement('canvas'), calcular(dados, ano, HOJE).cobs, ano, HOJE).toBlob(b => baixar(b, `aluguel-${ano}.png`));
}
