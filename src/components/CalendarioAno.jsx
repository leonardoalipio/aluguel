// Os 12 meses: 3 linhas × 4 em tela larga, sem rolagem; empilha em telas menores.
import MesDoAno from './MesDoAno.jsx';

export default function CalendarioAno({ meses, sel, setSel, abrirDia }) {
  return (
    <main className="grid grid-cols-1 gap-3 bg-nevoa p-4 sm:grid-cols-2 md:grid-cols-3 lg:min-h-0 lg:grid-cols-4 lg:grid-rows-3 lg:p-6">
      {meses.map((m, i) => (
        <MesDoAno key={m.m} mes={m} selecionado={sel === i}
          onSelecionar={() => setSel(sel === i ? null : i)}
          onDia={data => { setSel(i); abrirDia(data); }} />
      ))}
    </main>
  );
}
