// npm test — confere as regras de cálculo
import assert from 'node:assert';
import { cobrancas, porMes, atraso, encargos, calcular, relatorio } from './regras.js';

const base = { config: { inicio: '2026-01', debito_inicial: '500', dia_padrao: '21', valor_padrao: '700' }, meses: {} };

// cada pagamento conta para o mês de referência; diferença vai para o saldo acumulado
const pags = [{ data: '2026-01-27', valor: 700, ref: '2026-01' }, { data: '2026-02-28', valor: 210, ref: '2026-02' },
  { data: '2026-04-07', valor: 800, ref: '2026-03' }];
const cobs = porMes(cobrancas(base, 2026), pags);
assert.equal(cobs[0].pago, 0); assert.equal(cobs[0].saldo, 500);              // débito anterior fica no saldo
assert.equal(cobs[1].quitadoEm, '2026-01-27'); assert.equal(atraso(cobs[1], '2026-12-08'), 6);
assert.equal(cobs[2].pago, 210); assert.equal(cobs[2].quitadoEm, null); assert.equal(cobs[2].saldo, 990);
assert.equal(atraso(cobs[2], '2026-12-08'), 7);                              // não quitado: atraso para no fim do mês
assert.equal(cobs[3].quitadoEm, '2026-04-07'); assert.equal(atraso(cobs[3], '2026-12-08'), 17); // pago no mês seguinte
assert.equal(cobs[3].saldo, 890);                                            // 100 a mais abate o saldo

// acréscimo (juros) entra no saldo acumulado e no devido
const mA = { '2026-01': { dia: 21, valor: 700, ajuste: 30 } };
const cA = porMes(cobrancas({ ...base, meses: mA }, 2026), []);
assert.equal(cA[1].saldo, 1230); assert.equal(cA[2].saldo, 1930);
assert.equal(calcular({ ...base, meses: mA, pagamentos: [] }, 2026, '2026-01-30').devidoHoje, 1230);

// dia configurado e dia 31 em mês curto
const c2 = cobrancas({ ...base, meses: { '2026-02': { dia: 31, valor: 700 }, '2026-03': { dia: 10, valor: 750 } } }, 2026);
assert.equal(c2[2].venc, '2026-02-28'); assert.equal(c2[3].venc, '2026-03-10'); assert.equal(c2[3].valor, 750);

// juros dez/21 -> jan/10: 20 dias, 2% multa + 1% a.m. pro rata
const e = encargos(700, '2026-12-21', '2027-01-10', 2, 1);
assert.equal(e.dias, 20); assert.equal(e.multa, 14); assert.ok(Math.abs(e.juros - 4.6667) < 1e-3);
assert.equal(encargos(700, '2026-12-21', '2026-12-21', 2, 1).total, 0);

const r = calcular({ ...base, pagamentos: [{ data: '2026-01-27', valor: 700 }] }, 2027, '2026-01-30');
assert.equal(r.devidoHoje, 1200); assert.equal(r.saldoHoje, 500);
// relatório: um bloco por mês do ano, no formato do resumo
const txt = relatorio(porMes(cobrancas(base, 2026), [{ data: '2026-11-07', valor: 800, ref: '2026-10' }]), 2026, '2026-12-08');
assert.ok(txt.startsWith('# Relatório do aluguel 2026'));
assert.equal(txt.match(/^### /gm).length, 12);
assert.match(txt, /### Outubro\nAluguel\n    R\$\s700,00 · vence 21\/10\/2026\nPagamentos\n    07\/11\/2026 R\$\s800,00\nPago no mês\n    R\$\s800,00\nPago a mais\n    R\$\s100,00\nAtraso\n    17 dias \(quitado 07\/11\/2026\)/);
console.log('ok');
