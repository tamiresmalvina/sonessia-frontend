import { createElement, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Info, X } from "lucide-react";
import { obterComponenteIconeAudio } from "../data/icones-audio.js";
import { obterDadosDetalhesAudio } from "../utils/audio-details.js";

function LinhaMetadado({ rotulo, children, destaque = false }) {
  return (
    <div className="grid gap-2 border-t border-line-subtle py-4 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-4">
      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">{rotulo}</dt>
      <dd className={`min-w-0 text-sm leading-relaxed ${destaque ? "font-medium text-fg" : "text-fg-2"}`}>
        {children}
      </dd>
    </div>
  );
}

function AudioDetailsModal({ audio, onClose, triggerRef }) {
  const dialogRef = useRef(null);
  const dados = obterDadosDetalhesAudio(audio);
  const IconeAudio = obterComponenteIconeAudio(dados.icone);

  useEffect(() => {
    const focoAnterior = document.activeElement;
    const botaoAcionador = triggerRef.current;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("button")?.focus();

    function tratarTeclado(evento) {
      if (evento.key === "Escape") {
        evento.stopPropagation();
        onClose();
        return;
      }
      if (evento.key !== "Tab" || !dialogRef.current) return;
      const focaveis = [...dialogRef.current.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )];
      if (!focaveis.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }

    document.addEventListener("keydown", tratarTeclado);
    return () => {
      document.removeEventListener("keydown", tratarTeclado);
      document.body.style.overflow = overflowAnterior;
      if (botaoAcionador?.isConnected) botaoAcionador.focus();
      else if (focoAnterior instanceof HTMLElement && focoAnterior.isConnected) focoAnterior.focus();
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#191522]/55 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-audio-titulo"
        className="my-auto w-full max-w-[572px] overflow-hidden rounded-[20px] border border-line-subtle bg-surface px-5 shadow-[0_24px_80px_rgba(28,20,48,0.24)] sm:px-[26px]"
      >
        <header className={`flex items-start gap-4 pt-5 sm:pt-7 ${
          !dados.descricao && !dados.autor && !dados.licenca && !dados.fonte && !dados.creditos ? "pb-5 sm:pb-7" : ""
        }`}>
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line-subtle bg-accent-soft text-accent sm:size-[50px]">
            {createElement(IconeAudio, { size: 23, strokeWidth: 1.5, "aria-hidden": true })}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3">
              {dados.categoria || "Áudio"}
            </p>
            <h2 id="detalhes-audio-titulo" className="mt-1 break-words text-[22px] font-normal leading-tight tracking-[-0.035em] text-fg sm:text-[24px]">
              {dados.titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do áudio"
            className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full text-icon-2 transition-colors hover:bg-surface-hover hover:text-fg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <X size={19} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </header>

        {dados.descricao && (
          <p className="py-5 text-[15px] leading-relaxed text-fg-2 sm:py-6">
            {dados.descricao}
          </p>
        )}

        {(dados.autor || dados.licenca || dados.fonte || dados.creditos) && (
          <dl className={dados.descricao ? "border-t border-line-subtle" : "mt-5 border-t border-line-subtle sm:mt-6"}>
            {dados.autor && (
              <LinhaMetadado rotulo="Autor" destaque>{dados.autor}</LinhaMetadado>
            )}
            {dados.licenca && (
              <LinhaMetadado rotulo="Licença">
                <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="rounded-md border border-accent/30 bg-accent-soft px-2 py-0.5 font-mono text-xs font-medium text-accent">
                    {dados.licenca}
                  </span>
                  {dados.descricaoLicenca && <span>{dados.descricaoLicenca}</span>}
                </span>
              </LinhaMetadado>
            )}
            {dados.fonte && (
              <LinhaMetadado rotulo="Fonte">
                <a
                  href={dados.fonte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1.5 break-all font-medium text-accent transition-colors hover:text-accent-hover hover:underline hover:underline-offset-2 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {dados.fonte.replace(/^https?:\/\//, "")}
                  <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
                </a>
              </LinhaMetadado>
            )}
            {dados.creditos && (
              <LinhaMetadado rotulo="Créditos">
                <span className="block border-l-2 border-accent/50 pl-3 text-fg">
                  {dados.creditos}
                </span>
              </LinhaMetadado>
            )}
          </dl>
        )}
        <div className="border-t border-line-subtle" aria-hidden="true" />
      </section>
    </div>,
    document.body,
  );
}

export default function AudioInfo({ audio }) {
  const [aberto, setAberto] = useState(false);
  const triggerRef = useRef(null);
  const fechar = useCallback(() => setAberto(false), []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setAberto(true)}
        aria-label="Ver detalhes do áudio"
        title="Ver detalhes do áudio"
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-2 transition-[color,background-color,transform] hover:bg-accent-soft hover:text-accent active:scale-95 active:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1"
      >
        <Info size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {aberto && <AudioDetailsModal audio={audio} onClose={fechar} triggerRef={triggerRef} />}
    </>
  );
}
