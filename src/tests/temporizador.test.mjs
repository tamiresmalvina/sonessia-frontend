import test from "node:test";
import assert from "node:assert/strict";

import {
  criarMotorTemporizador,
  criarConfiguracaoTemporizador,
  estadoPainelTimer,
  formatarTempo,
  minutosParaSegundos,
  statusLabel,
} from "../components/timer/useSessionTimer.js";

test("converte minutos personalizados para segundos sem erro de unidade", () => {
  for (const minutos of [1, 5, 10, 15]) {
    assert.equal(minutosParaSegundos(String(minutos)), minutos * 60);
  }
  assert.equal(minutosParaSegundos(0), 0);
});

test("duração personalizada de ciclos usa horas e minutos no campo play", () => {
  const casos = [
    [0, 1, 60], [0, 5, 300], [0, 15, 900], [0, 45, 2700],
    [1, 0, 3600], [1, 30, 5400], [2, 15, 8100],
  ];
  for (const [horas, minutos, segundos] of casos) {
    const config = criarConfiguracaoTemporizador({
      mode: "cycles", durationMinutes: 30, personalizado: true,
      horas, minutos, pausaMinutos: 3, quantidade: 3,
    });
    assert.equal(config.play, segundos);
    assert.equal(config.pause, 180);
    assert.equal(config.count, 3);
  }
});

test("alternar entre opção predefinida e personalizada não reaproveita 30 minutos", () => {
  const personalizada = criarConfiguracaoTemporizador({
    mode: "cycles", durationMinutes: 30, personalizado: true,
    horas: 0, minutos: 1, pausaMinutos: 3, quantidade: 3,
  });
  const predefinida = criarConfiguracaoTemporizador({
    mode: "cycles", durationMinutes: 15, personalizado: false,
    horas: 0, minutos: 1, pausaMinutos: 3, quantidade: 3,
  });
  assert.equal(personalizada.play, 60);
  assert.equal(predefinida.play, 900);
});

test("estado do painel não oferece cancelar e diferencia execução de conclusão", () => {
  assert.deepEqual(estadoPainelTimer({ remaining: 42, completed: false }), {
    state: "running", cancelVisible: false, action: "Encerrar temporizador", remaining: 42,
  });
  assert.deepEqual(estadoPainelTimer({ remaining: 0, completed: true }), {
    state: "completed", cancelVisible: false, action: "Concluído", remaining: 0,
  });
});

test("duração conclui em zero, aciona parada real e aceita uma nova sessão", () => {
  let agora = 1000;
  let paradas = 0;
  const motor = criarMotorTemporizador({ now: () => agora, callbacks: { onFinish: () => { paradas += 1; } } });
  assert.equal(motor.start({ mode: "end", total: 60 }, true), true);
  agora += 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().completed, true);
  assert.equal(motor.getSnapshot().remaining, 0);
  assert.equal(paradas, 1);
  assert.match(statusLabel(motor.getSnapshot()), /concluído/);
  assert.equal(formatarTempo(0), "00:00");

  motor.cancel();
  assert.equal(motor.getSnapshot(), null);
  assert.equal(motor.start({ mode: "end", total: 300 }, true), true);
  assert.equal(motor.getSnapshot().remaining, 300);
});

test("ciclos pausam, retomam e encerram sem pausa após o último ciclo", () => {
  let agora = 0;
  let pausas = 0;
  let retomadas = 0;
  let paradas = 0;
  const motor = criarMotorTemporizador({
    now: () => agora,
    callbacks: {
      onPause: () => { pausas += 1; },
      onResume: () => { retomadas += 1; },
      onFinish: () => { paradas += 1; },
    },
  });
  motor.start({ mode: "cycles", play: 60, pause: minutosParaSegundos(1), count: 2 }, true);
  agora += 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().phase, "pause");
  assert.equal(motor.getSnapshot().remaining, 60);
  assert.equal(pausas, 1);

  agora += 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().phase, "play");
  assert.equal(motor.getSnapshot().cycle, 2);
  assert.equal(retomadas, 1);

  agora += 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().completed, true);
  assert.equal(pausas, 1);
  assert.equal(paradas, 1);
});

test("duração personalizada de 1 minuto se aplica a todos os ciclos e pausa por 3 minutos", () => {
  let agora = 0;
  let pausas = 0;
  let retomadas = 0;
  let encerramentos = 0;
  const motor = criarMotorTemporizador({
    now: () => agora,
    callbacks: {
      onPause: () => { pausas += 1; },
      onResume: () => { retomadas += 1; },
      onFinish: () => { encerramentos += 1; },
    },
  });
  const config = criarConfiguracaoTemporizador({
    mode: "cycles", durationMinutes: 30, personalizado: true,
    horas: 0, minutos: 1, pausaMinutos: 3, quantidade: 3,
  });
  assert.equal(motor.start(config, true), true);
  assert.equal(motor.getSnapshot().remaining, 60);

  for (let ciclo = 1; ciclo < 3; ciclo += 1) {
    agora += 60_000;
    motor.tick();
    assert.equal(motor.getSnapshot().phase, "pause");
    assert.equal(motor.getSnapshot().remaining, 180);
    agora += 180_000;
    motor.tick();
    assert.equal(motor.getSnapshot().cycle, ciclo + 1);
    assert.equal(motor.getSnapshot().remaining, 60);
  }
  agora += 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().completed, true);
  assert.equal(pausas, 2);
  assert.equal(retomadas, 2);
  assert.equal(encerramentos, 1);
});

test("pausa manual congela o prazo e retomar continua do tempo restante", () => {
  let agora = 0;
  const motor = criarMotorTemporizador({ now: () => agora });
  motor.start({ mode: "end", total: 60 }, true);
  agora += 20_000;
  motor.tick();
  motor.observePlaying(false);
  assert.equal(motor.getSnapshot().remaining, 40);
  agora += 10 * 60_000;
  motor.tick();
  assert.equal(motor.getSnapshot().remaining, 40);
  motor.observePlaying(true);
  agora += 40_000;
  motor.tick();
  assert.equal(motor.getSnapshot().completed, true);
});

test("cancelamento remove o deadline e impede conclusões ou retomadas futuras", () => {
  let agora = 0;
  let paradas = 0;
  const motor = criarMotorTemporizador({ now: () => agora, callbacks: { onFinish: () => { paradas += 1; } } });
  motor.start({ mode: "cycles", play: 10, pause: 5, count: 2 }, true);
  motor.cancel();
  agora += 100_000;
  motor.tick();
  assert.equal(motor.getSnapshot(), null);
  assert.equal(paradas, 0);
});
