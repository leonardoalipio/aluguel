// Coluna da história: navegação do ano, a história (do ano ou do mês escolhido), legenda e downloads.
import HistoriaAno from './HistoriaAno.jsx';
import HistoriaMes from './HistoriaMes.jsx';
import Legenda from './Legenda.jsx';

const botaoClaro = 'rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/10';
const seta = 'grid size-10 place-items-center rounded-full text-xl ring-1 ring-white/40 hover:bg-white/10';

export default function Lateral({ ano, setAno, resumo, calc, acoes, mes, onVoltar, abrirRelatorio, baixarImagem }) {
  return (
    <aside className="flex flex-col gap-6 bg-caneta p-6 text-white sm:p-8 lg:overflow-y-auto">
      <nav aria-label="Ano" className="flex items-center gap-3">
        <button type="button" onClick={() => setAno(ano - 1)} aria-label="Ano anterior" className={seta}>‹</button>
        <span aria-live="polite" className="font-display text-5xl tabular-nums">{ano}</span>
        <button type="button" onClick={() => setAno(ano + 1)} aria-label="Próximo ano" className={seta}>›</button>
      </nav>

      {/* key troca a cada mudança de história: é o único movimento da página */}
      <div key={mes ? mes.m : 'ano'} className="flex flex-col gap-5 motion-safe:animate-entrar">
        {mes ? <HistoriaMes mes={mes} acoes={acoes} onVoltar={onVoltar} /> : <HistoriaAno ano={ano} resumo={resumo} calc={calc} />}
      </div>

      <div className="mt-auto flex flex-col gap-4">
        <Legenda className="rounded-xl bg-surface p-3 text-ink" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={abrirRelatorio} className={botaoClaro}>Gerar relatório</button>
          <button type="button" onClick={baixarImagem} className={botaoClaro}>Baixar imagem</button>
        </div>
      </div>
    </aside>
  );
}
