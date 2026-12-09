// Clique num dia: vencimento do mês e pagamentos feitos nesse dia.
import { MESES, br, brl, calcular, cfgMes, atraso } from '../lib/regras.js';
import { botao, botaoPrimario, campo, cx } from '../lib/estilo.js';
import { HOJE } from '../hooks/useAluguel.js';
import Dialogo from './Dialogo.jsx';

const enviar = fn => e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.currentTarget))); };

function CamposPagamento({ p, valorPadrao, refPadrao, inicio }) {
  return <>
    <label className="flex items-center gap-1">R$ <input name="valor" type="number" min="0.01" step="0.01" required defaultValue={p?.valor ?? valorPadrao} className={cx(campo, 'w-24')} /></label>
    <label className="flex items-center gap-1">Referente a <input name="ref" type="month" required min={inicio} defaultValue={p?.ref ?? refPadrao} className={campo} /></label>
    <label className="flex flex-1 items-center gap-1">Obs <input name="obs" maxLength={500} defaultValue={p?.obs} className={cx(campo, 'min-w-24 flex-1')} /></label>
  </>;
}

export default function DiaDialog({ data, onClose, dados, acoes }) {
  const ref = data?.slice(0, 7), cfg = data && cfgMes(dados, ref);
  const pags = data ? dados.pagamentos.filter(p => p.data === data) : [];
  const c = data && calcular(dados, +ref.slice(0, 4), HOJE).cobs.find(x => x.ref === ref);
  const at = c ? atraso(c, HOJE) : 0;
  const corpo = f => ({ data, valor: +f.valor, obs: f.obs, ref: f.ref });
  return (
    <Dialogo aberto={!!data} onClose={onClose} titulo={data ? br(data) : ''}>
      {data && <div className="flex flex-col gap-5">
        <section>
          <h3 className="mb-2 font-semibold">Vencimento do mês</h3>
          <form key={`${data}-${cfg.dia}-${cfg.valor}`} onSubmit={enviar(f => acoes.salvarMes(data, +f.dia, +f.valor, !!f.seguintes))} className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">Dia <input name="dia" type="number" min="1" max="31" required defaultValue={cfg.dia} className={cx(campo, 'w-16')} /></label>
            <label className="flex items-center gap-2">Aluguel R$ <input name="valor" type="number" min="0" step="0.01" required defaultValue={cfg.valor} className={cx(campo, 'w-28')} /></label>
            <label className="flex items-center gap-2"><input name="seguintes" type="checkbox" className="size-4" /> aplicar aos meses seguintes do ano</label>
            <button className={botaoPrimario}>Salvar vencimento</button>
          </form>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">Pagamentos neste dia</h3>
          {pags.length ? pags.map(p => (
            <form key={`${p.id}-${p.valor}-${p.ref}-${p.obs}`} onSubmit={enviar(f => acoes.salvarPag(p.id, corpo(f)))} className="flex flex-wrap items-center gap-2 text-sm">
              <CamposPagamento p={p} inicio={dados.config.inicio} />
              <button className={botao}>Salvar</button>
              <button type="button" onClick={() => acoes.excluirPag(p.id)} className={cx(botao, 'text-danger')}>Excluir</button>
            </form>
          )) : <p className="text-sm text-gray-600">Nenhum pagamento neste dia. Lance um abaixo.</p>}
          <form key={`novo-${data}-${pags.length}`} onSubmit={enviar(f => acoes.salvarPag(null, corpo(f)))} className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-3 text-sm">
            <CamposPagamento valorPadrao={cfg.valor} refPadrao={ref} inicio={dados.config.inicio} />
            <button className={botaoPrimario}>Adicionar pagamento</button>
          </form>
        </section>
        {c && <p className="text-sm text-gray-600">{MESES[+ref.slice(5) - 1]}: pago {brl(c.pago)} de {brl(c.valor)}, falta {brl(Math.max(0, c.valor - c.pago))}{at ? `, ${at} dias de atraso` : ''}.</p>}
      </div>}
    </Dialogo>
  );
}
