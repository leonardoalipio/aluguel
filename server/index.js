// API do controle de aluguel: Express + SQLite embutido do Node (node:sqlite). Os dados ficam em aluguel.db (fora do git).
// Rodar junto com o front: npm run dev  ->  API em http://127.0.0.1:3001 (o Vite repassa /api para cá)
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const ARQ = fileURLToPath(new URL('../aluguel.db', import.meta.url));
const db = new DatabaseSync(ARQ);

db.exec(`
  create table if not exists config(chave text primary key, valor text not null);
  create table if not exists meses(ref text primary key, dia integer not null, valor real not null, ajuste real not null default 0);
  create table if not exists pagamentos(id integer primary key, data text not null, valor real not null, obs text not null default '', ref text not null);
`);
if (!db.prepare('select 1 from config').get()) {
  // banco novo: configuração inicial, sem pagamentos
  const cfg = db.prepare('insert into config values(?,?)');
  for (const par of [['debito_inicial', '0'], ['dia_padrao', '21'], ['valor_padrao', '700'], ['inicio', '2026-01']]) cfg.run(...par);
}

const DATA = /^\d{4}-\d{2}-\d{2}$/, REF = /^\d{4}-\d{2}$/;
const numero = v => typeof v === 'number' && Number.isFinite(v);
class ErroEntrada extends Error {}

function pagamento(b) {
  const { data, valor, ref } = b, obs = String(b.obs ?? '').slice(0, 500);
  if (typeof data !== 'string' || !DATA.test(data)) throw new ErroEntrada('data inválida');
  if (typeof ref !== 'string' || !REF.test(ref)) throw new ErroEntrada('mês de referência inválido');
  // mês antes do início não tem cobrança: o pagamento sumiria dos cards mas contaria no saldo total
  if (ref < db.prepare("select valor from config where chave = 'inicio'").get().valor) throw new ErroEntrada('mês antes do início do controle');
  if (!numero(valor) || valor <= 0) throw new ErroEntrada('valor deve ser > 0');
  return [data, valor, obs, ref];
}

const app = express();
app.use(express.json());

app.get('/api/dados', (req, res) => res.json({
  config: Object.fromEntries(db.prepare('select chave, valor from config').all().map(r => [r.chave, r.valor])),
  meses: Object.fromEntries(db.prepare('select * from meses').all().map(r => [r.ref, r])),
  pagamentos: db.prepare('select * from pagamentos order by data, id').all(),
}));

app.post('/api/pagamentos', (req, res) => {
  const r = db.prepare('insert into pagamentos(data, valor, obs, ref) values(?,?,?,?)').run(...pagamento(req.body));
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

app.put('/api/pagamentos/:id', (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next();
  db.prepare('update pagamentos set data=?, valor=?, obs=?, ref=? where id=?').run(...pagamento(req.body), +req.params.id);
  res.json({ ok: true });
});

app.delete('/api/pagamentos/:id', (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next();
  db.prepare('delete from pagamentos where id=?').run(+req.params.id);
  res.json({ ok: true });
});

app.put('/api/meses', (req, res) => {
  const { ref, dia, valor, ajuste = 0 } = req.body;
  if (typeof ref !== 'string' || !REF.test(ref)) throw new ErroEntrada('mês inválido');
  if (!Number.isInteger(dia) || dia < 1 || dia > 31) throw new ErroEntrada('dia deve ser 1–31');
  if (!numero(valor) || valor < 0) throw new ErroEntrada('valor inválido');
  if (!numero(ajuste)) throw new ErroEntrada('acréscimo inválido');
  db.prepare('insert or replace into meses(ref, dia, valor, ajuste) values(?,?,?,?)').run(ref, dia, valor, ajuste);
  res.json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ erro: 'não encontrado' }));
// Entrada inválida (inclui JSON malformado) vira 400 com { erro }, no formato da API.
app.use((err, req, res, next) => {
  if (err instanceof ErroEntrada || err.type === 'entity.parse.failed') return res.status(400).json({ erro: err.message });
  next(err);
});

app.listen(3001, '127.0.0.1', () => console.log('API em http://127.0.0.1:3001 — banco:', ARQ));
