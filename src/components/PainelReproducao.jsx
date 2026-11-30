/**
 * Painel compacto de reprodução sonora.
 * Exibe: temporizador | play/pause (gradiente) | volume geral
 *
 * @param {{
 *   tocando: boolean,
 *   sonsAtivos: number,
 *   volumeGeral: number,
 *   onReproduzirPausar: () => void,
 *   onVolumeGeral: (v: number) => void,
 *   onTemporizador?: () => void,
 * }} props
 */
export function PainelReproducao({
  tocando,
  sonsAtivos,
  volumeGeral,
  onReproduzirPausar,
  onVolumeGeral,
  onTemporizador,
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Container principal do player */}
      <div
        className="inline-flex items-center gap-5 rounded-2xl border px-6 py-3"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border-subtle)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        }}
      >
        {/* Temporizador */}
        <button
          type="button"
          onClick={onTemporizador}
          disabled={!onTemporizador}
          aria-label="Configurar temporizador"
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-[var(--color-icon-secondary)] transition-all hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-icon-primary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 2.5" />
            <path d="M5 3l1.5 1.5" />
            <path d="M19 3l-1.5 1.5" />
            <path d="M9 1h6" />
          </svg>
        </button>

        {/* Play / Pause */}
        <button
          type="button"
          onClick={onReproduzirPausar}
          aria-label={tocando ? "Pausar reprodução" : "Iniciar reprodução"}
          aria-pressed={tocando}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
          style={{
            background:
              "linear-gradient(135deg, var(--color-accent) 0%, #9B6BA6 100%)",
            color: "var(--color-on-accent)",
            boxShadow:
              "0 2px 10px color-mix(in srgb, var(--color-accent) 40%, transparent)",
          }}
        >
          {tocando ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>

        {/* Volume geral */}
        <button
          type="button"
          onClick={() => onVolumeGeral(volumeGeral === 0 ? 70 : 0)}
          aria-label={volumeGeral === 0 ? "Ativar som" : "Silenciar som"}
          aria-pressed={volumeGeral === 0}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-[var(--color-icon-secondary)] transition-all hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-icon-primary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
        >
          {volumeGeral === 0 ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : volumeGeral < 50 ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          )}
        </button>
      </div>

      {/* Status */}
      <p
        className="text-xs font-medium tracking-widest uppercase"
        style={{
          color: "var(--color-text-tertiary)",
          letterSpacing: "0.12em",
        }}
        aria-live="polite"
        aria-atomic="true"
      >
        {tocando ? "Reproduzindo" : "Pausado"}
        {" · "}
        {sonsAtivos} {sonsAtivos === 1 ? "som ativo" : "sons ativos"}
      </p>
    </div>
  );
}
