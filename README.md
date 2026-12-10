# Controle do aluguel

App pessoal para acompanhar o aluguel de um imóvel: quanto o inquilino deve hoje, quais meses foram quitados e o atraso médio, tudo num calendário do ano.

![Antes e depois do redesign](post-linkedin.png)

*Dados fictícios.*

## O que faz

- Calendário dos 12 meses com vencimentos, pagamentos e dias em atraso
- Status por mês: pago, parcial, em aberto ou a vencer
- Resumo do ano em texto, com saldo devedor, atraso médio e débito do ano anterior
- Registro de pagamentos e ajuste de valor/vencimento por mês
- Relatório em texto e exportação em imagem

## Stack

React 19, Tailwind CSS 4 e Vite no front; Node.js, Express e SQLite embutido do Node (`node:sqlite`) na API.

## Rodar

Requer Node.js 22.5 ou mais novo (por causa do `node:sqlite`).

```bash
npm install
npm run dev   # API em 127.0.0.1:3001 e front em http://localhost:5173
npm test      # testes das regras de negócio
```

Os dados ficam em `aluguel.db`, criado na primeira execução e fora do git.
