import { useEffect, useState, useSyncExternalStore } from "react";

export function formatarTempo(segundos) {
  const seguro = Math.max(0, Math.ceil(segundos));
  if (seguro === 0) return "00:00";
  const horas = Math.floor(seguro / 3600);
  const minutos = Math.floor((seguro % 3600) / 60);
  const segundosRestantes = seguro % 60;
  return horas > 0
    ? `${horas}:${String(minutos).padStart(2, "0")}:${String(segundosRestantes).padStart(2, "0")}`
    : `${minutos}:${String(segundosRestantes).padStart(2, "0")}`;
}

export function minutosParaSegundos(minutos) {
  const valor = Number(minutos);
  return Number.isFinite(valor) && valor > 0 ? Math.round(valor * 60) : 0;
}

export function criarConfiguracaoTemporizador({
  mode,
  durationMinutes,
  personalizado = false,
  horas = 0,
  minutos = 0,
  pausaMinutos = 0,
  quantidade = 1,
}) {
  const duracaoSegundos = personalizado
    ? Number(horas) * 3600 + minutosParaSegundos(minutos)
    : minutosParaSegundos(durationMinutes);

  if (mode === "end") return { mode, total: duracaoSegundos };
  if (mode === "cycles") {
    return {
      mode,
      play: duracaoSegundos,
      pause: minutosParaSegundos(pausaMinutos),
      count: Number(quantidade),
    };
  }
  return { mode };
}

export function statusLabel(session) {
  if (!session) return "";
  if (session.completed) return "Temporizador concluído · reprodução encerrada";
  if (session.mode === "cycles") {
    if (session.phase === "pause") return `PAUSA PROGRAMADA · ${formatarTempo(session.remaining)}`;
    return `CICLO ${session.cycle} DE ${session.count} · ${formatarTempo(session.remaining)}`;
  }
  return `ENCERRA EM ${formatarTempo(session.remaining)}`;
}

export function estadoPainelTimer(session) {
  if (!session) return { state: "idle", cancelVisible: false, action: null, remaining: null };
  if (session.completed) {
    return { state: "completed", cancelVisible: false, action: "Concluído", remaining: 0 };
  }
  return { state: "running", cancelVisible: false, action: "Encerrar temporizador", remaining: session.remaining };
}

export function criarMotorTemporizador({ now = Date.now, callbacks = {} } = {}) {
  let session = null;
  let deadline = null;
  let playing = false;
  let listeners = new Set();
  let actions = callbacks;
  const getSnapshot = () => session;
  const publish = () => listeners.forEach((listener) => listener());
  const setSession = (next) => {
    session = next;
    publish();
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setCallbacks(next) { actions = next; },
    observePlaying(nextPlaying) {
      if (playing === nextPlaying) return;
      playing = nextPlaying;
      if (!session || session.completed || session.phase === "pause") return;
      if (!nextPlaying && session.running) {
        const remaining = Math.max(0, Math.ceil((deadline - now()) / 1000));
        deadline = null;
        setSession({ ...session, remaining, running: false });
      } else if (nextPlaying && !session.running) {
        deadline = now() + session.remaining * 1000;
        setSession({ ...session, running: true });
      }
    },
    start(config, isPlaying = playing) {
      playing = isPlaying;
      const total = config.total ?? config.play;
      if (!(Number.isFinite(total) && total > 0)) return false;
      if (config.mode === "cycles" &&
        (!(Number.isFinite(config.pause) && config.pause > 0) ||
          !(Number.isInteger(config.count) && config.count > 0))) return false;
      deadline = playing ? now() + total * 1000 : null;
      setSession({ ...config, phase: "play", cycle: 1, remaining: total, running: playing, completed: false });
      return true;
    },
    tick() {
      if (!session || session.completed || !session.running || deadline == null) return;
      const remaining = Math.max(0, Math.ceil((deadline - now()) / 1000));
      if (remaining > 0) {
        if (session.remaining !== remaining) setSession({ ...session, remaining });
        return;
      }
      if (session.mode === "cycles" && session.phase === "play" && session.cycle < session.count) {
        const next = { ...session, phase: "pause", remaining: session.pause, running: true };
        deadline = now() + next.pause * 1000;
        setSession(next);
        void actions.onPause?.();
        return;
      }
      if (session.mode === "cycles" && session.phase === "pause") {
        const next = { ...session, phase: "play", cycle: session.cycle + 1, remaining: session.play, running: true };
        deadline = now() + next.play * 1000;
        setSession(next);
        void actions.onResume?.();
        return;
      }
      deadline = null;
      setSession({ ...session, remaining: 0, running: false, completed: true });
      void actions.onFinish?.();
    },
    cancel() {
      deadline = null;
      setSession(null);
    },
  };
}

export function useSessionTimer(playing, callbacks = {}) {
  const [motor] = useState(() => criarMotorTemporizador());
  const session = useSyncExternalStore(motor.subscribe, motor.getSnapshot, motor.getSnapshot);
  useEffect(() => { motor.setCallbacks(callbacks); }, [motor, callbacks]);
  useEffect(() => { motor.observePlaying(playing); }, [motor, playing]);
  useEffect(() => {
    if (!session?.running) return undefined;
    const interval = setInterval(() => motor.tick(), 200);
    return () => clearInterval(interval);
  }, [motor, session]);
  return { session, start: (config) => motor.start(config, playing), cancel: motor.cancel };
}
