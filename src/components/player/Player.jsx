import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import { TimerControl } from "../timer/timer";
import { statusLabel, useSessionTimer } from "../timer/useSessionTimer.js";

function Equalizador() {
  return (
    <span className="eq flex h-4 items-end gap-[3px]" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Player({
  tocando,
  volumeGeral,
  sonsAtivos,
  erroReproducao,
  onReproduzirPausar,
  onParar,
  onVolumeGeral,
}) {
  const [volumeAberto, setVolumeAberto] = useState(false);
  const volumeRef = useRef(null);

  const timer = useSessionTimer(tocando, {
    onPause: onReproduzirPausar,
    onResume: onReproduzirPausar,
    onFinish: onParar,
  });
  const somMutado = volumeGeral === 0;
  const { session: timerSession, cancel: cancelarTimer } = timer;

  useEffect(() => {
    if (sonsAtivos === 0 && timerSession && !timerSession.completed) {
      cancelarTimer();
    }
  }, [sonsAtivos, timerSession, cancelarTimer]);

  useEffect(() => {
    function fecharAoClicarFora(evento) {
      if (volumeRef.current && !volumeRef.current.contains(evento.target)) {
        setVolumeAberto(false);
      }
    }

    function fecharComEscape(evento) {
      if (evento.key === "Escape") {
        setVolumeAberto(false);
      }
    }

    document.addEventListener("pointerdown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);

    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, []);

  if (sonsAtivos === 0) {
    return timer.session?.completed ? (
      <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-accent" role="status">
        {statusLabel(timer.session)}
      </p>
    ) : null;
  }

  return (
    <section
      aria-label="Player de ambiente sonoro"
      className="relative z-20 mx-auto mt-12 flex w-full flex-col items-center"
    >
      <div className="flex items-center gap-4 rounded-[21px] border border-line-subtle bg-surface px-4 py-2.5 shadow-[0_2px_8px_rgba(35,25,70,0.07)]">
        {/* Temporizador */}
        <TimerControl timer={timer} />

        {/* Play / Pause */}
        <button
          type="button"
          onClick={() => void onReproduzirPausar()}
          aria-label={tocando ? "Pausar reprodução" : "Iniciar reprodução"}
          aria-pressed={tocando}
          className="play grid size-[66px] shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform duration-200 hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
        >
          {tocando ? (
            <Pause
              size={23}
              fill="currentColor"
              strokeWidth={0}
              aria-hidden="true"
            />
          ) : (
            <Play
              size={23}
              fill="currentColor"
              strokeWidth={0}
              className="translate-x-0.5"
              aria-hidden="true"
            />
          )}
        </button>

        {/* Volume */}
        <div className="relative" ref={volumeRef}>
          <button
            type="button"
            onClick={() => setVolumeAberto((atual) => !atual)}
            aria-label={
              volumeAberto
                ? "Fechar controle de volume"
                : "Abrir controle de volume"
            }
            aria-expanded={volumeAberto}
            aria-controls="player-volume-popover"
            className={`player-side-control grid size-[52px] cursor-pointer place-items-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
              volumeAberto ? "is-active" : ""
            }`}
          >
            {somMutado ? (
              <VolumeX size={19} strokeWidth={1.6} aria-hidden="true" />
            ) : volumeGeral < 50 ? (
              <Volume1 size={19} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Volume2 size={19} strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          {volumeAberto && (
            <div
              id="player-volume-popover"
              role="group"
              aria-label="Ajustes de volume"
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-[264px] rounded-xl border border-line bg-surface p-4 shadow-xl sm:right-[-90px] sm:w-[264px]"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">
                  Volume geral
                </span>

                <output
                  htmlFor="player-volume-slider"
                  className="font-mono text-xs tabular-nums text-fg"
                >
                  {volumeGeral}%
                </output>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onVolumeGeral(somMutado ? 100 : 0)}
                  aria-label={somMutado ? "Ativar som" : "Silenciar som"}
                  aria-pressed={somMutado}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-fg-2 transition-colors hover:bg-surface-hover hover:text-fg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {somMutado ? (
                    <VolumeX size={17} aria-hidden="true" />
                  ) : (
                    <Volume2 size={17} aria-hidden="true" />
                  )}
                </button>

                <input
                  id="player-volume-slider"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={volumeGeral}
                  onChange={(evento) =>
                    onVolumeGeral(Number(evento.target.value))
                  }
                  aria-label="Volume geral"
                  aria-valuetext={`${volumeGeral}%`}
                  className="vol cursor-pointer"
                  style={{ "--v": `${volumeGeral}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status */}
      <div
        className="mt-4 flex min-h-5 items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3"
        aria-live="polite"
        aria-atomic="true"
      >
        {tocando && <Equalizador />}

        <span>{tocando ? "Reproduzindo" : "Pausado"}</span>

        <span aria-hidden="true">·</span>

        <span>
          {sonsAtivos} {sonsAtivos === 1 ? "som" : "sons"}
        </span>
      </div>

      {erroReproducao && (
        <p
          className="mt-2 max-w-md text-center text-xs text-rose-700 dark:text-rose-300"
          role="alert"
        >
          {erroReproducao}
        </p>
      )}

      {timer.session && (
        <p
          className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-accent"
          aria-live="polite"
        >
          {statusLabel(timer.session)}
        </p>
      )}
    </section>
  );
}
