import { baixarRelatorio, textoRelatorio } from '../lib/baixar.js';
import { botao, botaoPrimario } from '../lib/estilo.js';
import Dialogo from './Dialogo.jsx';

export default function RelatorioDialog({ ano, aberto, onClose, dados }) {
  const texto = aberto ? textoRelatorio(dados, ano) : '';
  return (
    <Dialogo aberto={aberto} onClose={onClose} titulo={`Relatório de ${ano}`}>
      <textarea readOnly value={texto} aria-label="Texto do relatório" className="h-[60vh] w-full rounded-lg border border-gray-300 p-3 font-mono text-xs leading-relaxed" />
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => navigator.clipboard.writeText(texto)} className={botaoPrimario}>Copiar texto</button>
        <button type="button" onClick={() => baixarRelatorio(texto, ano)} className={botao}>Baixar .md</button>
      </div>
    </Dialogo>
  );
}
