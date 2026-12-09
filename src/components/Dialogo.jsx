// <dialog> nativo: prende o foco e fecha com Esc.
import { useEffect, useRef } from 'react';

export default function Dialogo({ aberto, onClose, titulo, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (aberto && !d.open) d.showModal();
    else if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={titulo}
      className="m-auto w-[min(42rem,95vw)] rounded-2xl bg-surface p-6 text-ink shadow-2xl backdrop:bg-caneta/60 open:motion-safe:animate-entrar">
      {aberto && <>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl">{titulo}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="grid size-9 place-items-center rounded-full text-lg hover:bg-gray-100">✕</button>
        </div>
        {children}
      </>}
    </dialog>
  );
}
