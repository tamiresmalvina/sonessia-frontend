import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AudioLines, ExternalLink, X } from "lucide-react";

function LinhaInfo({ rotulo, children, destaque = false }) {
  return (
    <div className="grid gap-2 border-t border-line-subtle py-4 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-4">
      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">{rotulo}</dt>
      <dd className={`min-w-0 text-sm leading-relaxed ${destaque ? "font-medium text-fg" : "text-fg-2"}`}>
        {children}
      </dd>
    </div>
  );
}

export default function ModalInfoAmbientePronto({ ambiente, onFechar, triggerRef }) {
  const dialogRef = useRef(null);
  const audios = Array.isArray(ambiente.audios) ? ambiente.audios : [];
  let fonteValida = null;
  if (typeof ambiente.fonteImagem === "string" && ambiente.fonteImagem.trim()) {
    try {
      const url = new URL(ambiente.fonteImagem.trim());
      if (url.protocol === "http:" || url.protocol === "https:") fonteValida = url.href;
    } catch { /* Fonte inválida permanece como texto não exibido. */ }
  }
  const licencaImagemExibida =
    ambiente.licencaImagem === "Outra" &&
    typeof ambiente.licencaImagemPersonalizada === "string" &&
    ambiente.licencaImagemPersonalizada.trim()
      ? ambiente.licencaImagemPersonalizada.trim()
      : ambiente.licencaImagem;

  useEffect(() => {
    const focoAnterior = document.activeElement;
    const botaoAcionador = triggerRef?.current;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("button")?.focus();

    function tratarTeclado(evento) {
      if (evento.key === "Escape") {
        evento.stopPropagation();
        onFechar();
      }
      if (evento.key !== "Tab" || !dialogRef.current) return;
      const focaveis = [...dialogRef.current.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
      if (!focaveis.length) return;
      if (evento.shiftKey && document.activeElement === focaveis[0]) {
        evento.preventDefault();
        focaveis.at(-1).focus();
      } else if (!evento.shiftKey && document.activeElement === focaveis.at(-1)) {
        evento.preventDefault();
        focaveis[0].focus();
      }
    }
    document.addEventListener("keydown", tratarTeclado);
    return () => {
      document.removeEventListener("keydown", tratarTeclado);
      document.body.style.overflow = overflowAnterior;
      if (botaoAcionador?.isConnected) botaoAcionador.focus();
      else if (focoAnterior instanceof HTMLElement && focoAnterior.isConnected) focoAnterior.focus();
    };
  }, [onFechar, triggerRef]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#191522]/55 p-3 backdrop-blur-[2px] sm:p-6" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) onFechar(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="detalhes-ambiente-titulo" className="my-auto max-h-[min(90vh,850px)] w-full max-w-[572px] overflow-y-auto rounded-[20px] border border-line-subtle bg-surface px-5 shadow-[0_24px_80px_rgba(28,20,48,0.24)] sm:px-[26px]">
        <header className="flex items-start gap-4 pt-5 sm:pt-7">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line-subtle bg-accent-soft text-accent sm:size-[50px]">
            <AudioLines size={23} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3">Ambiente sonoro</p>
            <h2 id="detalhes-ambiente-titulo" className="mt-1 break-words text-[22px] font-normal leading-tight tracking-[-0.035em] text-fg sm:text-[24px]">{ambiente.nome}</h2>
          </div>
          <button type="button" onClick={onFechar} aria-label={`Fechar informações de ${ambiente.nome}`} className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full text-icon-2 transition-colors hover:bg-surface-hover hover:text-fg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
            <X size={19} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </header>

        {ambiente.descricao && <p className="py-5 text-[15px] leading-relaxed text-fg-2 sm:py-6">{ambiente.descricao}</p>}

        {(ambiente.autorImagem || ambiente.licencaImagem || fonteValida) && (
          <section className={ambiente.descricao ? "border-t border-line-subtle" : "mt-5 border-t border-line-subtle sm:mt-6"} aria-labelledby="detalhes-ambiente-creditos-capa">
            <h3 id="detalhes-ambiente-creditos-capa" className="py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">Créditos da imagem de capa</h3>
            <dl>
              {ambiente.autorImagem && <LinhaInfo rotulo="Autor da imagem" destaque>{ambiente.autorImagem}</LinhaInfo>}
              {ambiente.licencaImagem && <LinhaInfo rotulo="Licença da imagem"><span className="rounded-md border border-accent/30 bg-accent-soft px-2 py-0.5 font-mono text-xs font-medium text-accent">{licencaImagemExibida}</span></LinhaInfo>}
              {fonteValida && <LinhaInfo rotulo="Fonte da imagem"><a href={fonteValida} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1.5 break-all font-medium text-accent hover:underline hover:underline-offset-2 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">{fonteValida.replace(/^https?:\/\//, "")}<ExternalLink size={14} className="shrink-0" aria-hidden="true" /></a></LinhaInfo>}
            </dl>
          </section>
        )}

        <section className="mt-2 border-t border-line-subtle pb-2" aria-labelledby="detalhes-ambiente-audios">
          <h3 id="detalhes-ambiente-audios" className="py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">Áudios presentes</h3>
          {audios.length ? <ul className="divide-y divide-line-subtle">{audios.map((item, indice) => {
            const titulo = item.titulo || item.audio?.titulo || item.nome || "Áudio";
            return <li key={item.idAudio || item.audio?.idAudio || indice} className="flex items-center justify-between gap-4 py-3"><span className="min-w-0 break-words text-sm font-medium text-fg">{titulo}</span>{typeof item.volume === "number" && Number.isFinite(item.volume) && <span className="shrink-0 font-mono text-xs tabular-nums text-fg-2">{item.volume}%</span>}</li>;
          })}</ul> : <p className="pb-4 text-sm text-fg-2">Nenhum áudio associado.</p>}
        </section>
      </section>
    </div>,
    document.body,
  );
}
