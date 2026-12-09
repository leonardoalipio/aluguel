// Tela do ano: coluna da história à esquerda, calendário dos 12 meses à direita.
import { useState } from 'react';
import { useAluguel } from './hooks/useAluguel.js';
import { baixarImagem } from './lib/baixar.js';
import CalendarioAno from './components/CalendarioAno.jsx';
import DiaDialog from './components/DiaDialog.jsx';
import Lateral from './components/Lateral.jsx';
import RelatorioDialog from './components/RelatorioDialog.jsx';

export default function App() {
  const a = useAluguel();
  const [sel, setSel] = useState(null);
  const [dia, setDia] = useState(null);
  const [relatorio, setRelatorio] = useState(false);

  if (!a.dados) return <p className="grid h-dvh place-items-center bg-caneta text-white">Carregando os pagamentos…</p>;
  const mes = sel != null && a.meses[sel].c ? a.meses[sel] : null;
  return (
    <div className="text-ink lg:grid lg:h-dvh lg:grid-cols-[minmax(22rem,27rem)_1fr] lg:overflow-hidden">
      <Lateral {...a} mes={mes} onVoltar={() => setSel(null)}
        abrirRelatorio={() => setRelatorio(true)} baixarImagem={() => baixarImagem(a.dados, a.ano)} />
      <CalendarioAno meses={a.meses} sel={sel} setSel={setSel} abrirDia={setDia} />
      <DiaDialog data={dia} onClose={() => setDia(null)} dados={a.dados} acoes={a.acoes} />
      <RelatorioDialog ano={a.ano} aberto={relatorio} onClose={() => setRelatorio(false)} dados={a.dados} />
    </div>
  );
}
