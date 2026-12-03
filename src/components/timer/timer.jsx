import { useState } from "react";
import { Timer as TimerIcon } from "lucide-react";
import { criarConfiguracaoTemporizador, estadoPainelTimer, formatarTempo, statusLabel } from "./useSessionTimer.js";

export function TimerControl({ timer }) {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState("end");
  const [duracao, setDuracao] = useState(30);
  const [personalizado, setPersonalizado] = useState(false);
  const [horas, setHoras] = useState(1);
  const [minutos, setMinutos] = useState(0);
  const [pausa, setPausa] = useState(5);
  const [quantidade, setQuantidade] = useState(3);

  const painel = estadoPainelTimer(timer.session);
  const concluido = painel.state === "completed";
  const ativo = painel.state === "running";

  function iniciar() {
    const config = criarConfiguracaoTemporizador({
      mode: modo,
      durationMinutes: duracao,
      personalizado,
      horas,
      minutos,
      pausaMinutos: pausa,
      quantidade,
    });

    timer.start(config);
    setAberto(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAberto((atual) => !atual)}
        aria-label={ativo ? "Temporizador ativo" : "Abrir temporizador"}
        aria-expanded={aberto}
        aria-controls="timer-popover"
        className={`player-side-control grid size-[52px] cursor-pointer place-items-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
          aberto || ativo ? "is-active" : ""
        }`}
      >
        <TimerIcon size={19} strokeWidth={1.6} aria-hidden="true" />
      </button>

      {aberto && (
        <>
          <button
            type="button"
            aria-label="Fechar configurações do temporizador"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setAberto(false)}
          />

          <div
            id="timer-popover"
            role="dialog"
            aria-label="Configurações do temporizador"
            className="absolute left-1/2 top-[calc(100%+12px)] z-50 w-[min(356px,calc(100vw-32px))] -translate-x-1/2 rounded-xl border border-line bg-surface p-4 shadow-xl sm:w-[374px]"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-medium text-fg">Temporizador</h3>

            </div>

            {concluido ? (
              <div className="space-y-4">
                <div className="rounded-lg bg-accent-soft p-4 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">
                    Tempo restante
                  </p>
                  <p className="mt-2 text-3xl font-light tabular-nums text-accent" aria-live="polite">
                    {formatarTempo(0)}
                  </p>
                  <p className="mt-2 text-xs text-fg-2">{statusLabel(timer.session)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    timer.cancel();
                    setAberto(false);
                  }}
                  className="w-full cursor-pointer rounded-[10px] bg-accent py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  Concluído
                </button>
              </div>
            ) : ativo ? (
              <div className="space-y-4">
                <div className="rounded-lg bg-accent-soft p-4 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">
                    Tempo restante
                  </p>

                  <p
                    className="mt-2 text-3xl font-light tabular-nums text-accent"
                    aria-live="polite"
                  >
                    {formatarTempo(painel.remaining)}
                  </p>

                  <p className="mt-2 text-xs text-fg-2">
                    {statusLabel(timer.session)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    timer.cancel();
                    setAberto(false);
                  }}
                  className="w-full cursor-pointer rounded-[10px] bg-accent py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                >
                  {painel.action}
                </button>
              </div>
            ) : (
              <>
                <div
                  className="grid grid-cols-3 rounded-xl bg-bg-2 p-1"
                  role="group"
                  aria-label="Modo do temporizador"
                >
                  {[
                    ["none", "Sem temporizador"],
                    ["end", "Encerrar depois"],
                    ["cycles", "Ciclos"],
                  ].map(([valor, texto]) => (
                    <button
                      key={valor}
                      type="button"
                      onClick={() => setModo(valor)}
                      aria-pressed={modo === valor}
                      className={`cursor-pointer rounded-lg px-1 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        modo === valor
                          ? "bg-accent text-on-accent shadow-sm"
                          : "text-fg-2 hover:text-fg"
                      }`}
                    >
                      {texto}
                    </button>
                  ))}
                </div>

                {modo !== "none" && (
                  <>
                    <p className="mb-2 mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">
                      {modo === "end"
                        ? "Encerrar depois de"
                        : "Duração de cada ciclo"}
                    </p>

                    <div className="grid grid-cols-4 gap-1.5">
                      {[15, 30, 45, 60, 120, 240].map((valor) => (
                        <button
                          key={valor}
                          type="button"
                          onClick={() => {
                            setDuracao(valor);
                            setPersonalizado(false);
                          }}
                          aria-pressed={duracao === valor && !personalizado}
                          className={`cursor-pointer rounded-lg border py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                            duracao === valor && !personalizado
                              ? "border-accent-soft bg-accent-soft text-accent"
                              : "border-line-subtle text-fg-2 hover:bg-surface-hover"
                          }`}
                        >
                          {valor >= 60 ? `${valor / 60} h` : `${valor} min`}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setPersonalizado(true)}
                        aria-pressed={personalizado}
                        className={`col-span-2 cursor-pointer rounded-lg border py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                          personalizado
                            ? "border-accent-soft bg-accent-soft text-accent"
                            : "border-line-subtle text-fg-2 hover:bg-surface-hover"
                        }`}
                      >
                        Personalizado
                      </button>
                    </div>

                    {personalizado && (
                      <div className="mt-3 flex items-center gap-3">
                        <label className="flex-1 text-xs text-fg-2">
                          Horas
                          <input
                            type="number"
                            min="0"
                            max="23"
                            value={horas}
                            onChange={(e) => setHoras(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                          />
                        </label>

                        <label className="flex-1 text-xs text-fg-2">
                          Minutos
                          <input
                            type="number"
                            min="0"
                            max="59"
                            value={minutos}
                            onChange={(e) => setMinutos(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                          />
                        </label>
                      </div>
                    )}

                    {modo === "cycles" && (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <label className="text-xs text-fg-2">
                          Pausa (min)
                          <input
                            type="number"
                            min="1"
                            value={pausa}
                            onChange={(e) => setPausa(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                          />
                        </label>

                        <label className="text-xs text-fg-2">
                          Quantidade de ciclos
                          <input
                            type="number"
                            min="1"
                            value={quantidade}
                            onChange={(e) =>
                              setQuantidade(Number(e.target.value))
                            }
                            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                          />
                        </label>
                      </div>
                    )}
                  </>
                )}

                <button
                  type="button"
                  disabled={
                    modo === "none" ||
                    (personalizado && horas === 0 && minutos === 0)
                  }
                  onClick={iniciar}
                  className="mt-4 w-full cursor-pointer rounded-[10px] bg-accent py-3 text-sm font-semibold text-on-accent lift transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Iniciar temporizador
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
