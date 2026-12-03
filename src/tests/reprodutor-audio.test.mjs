import test from "node:test";
import assert from "node:assert/strict";

import { criarControladorReproducaoAudio } from "../services/reprodutor-audio.js";
import { criarAmbienteAudioFalso } from "./helpers/audio-context-falso.mjs";

function criarTesteReprodutor(opcoes = {}) {
  const ambiente = criarAmbienteAudioFalso(opcoes);
  const reprodutor = criarControladorReproducaoAudio(ambiente.opcoes);
  return { ...ambiente, executarAgendamento: ambiente.opcoes.executarAgendamento, reprodutor };
}

test("baixa e decodifica uma vez, preserva volume individual e geral", async () => {
  const ambiente = criarAmbienteAudioFalso();
  let chamadasFetch = 0;
  ambiente.opcoes.buscarAudio = async () => {
    chamadasFetch += 1;
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
  };
  const reprodutor = criarControladorReproducaoAudio(ambiente.opcoes);
  reprodutor.sincronizarAudios([{ idAudio: "chuva", arquivo: "https://cdn.test/chuva.mp3" }]);
  await reprodutor.definirVolume("chuva", 40);
  assert.equal(await reprodutor.reproduzirPausar(), true);
  assert.equal(chamadasFetch, 1);
  assert.equal(ambiente.fontes.length, 1);

  reprodutor.definirVolumeGeral(50);
  const ganhoFaixa = ambiente.ganhos[1];
  assert.equal(ganhoFaixa.gain.eventos.at(-1).valor, 0.4);
  assert.equal(ambiente.ganhos[0].gain.eventos.at(-1).valor, 0.5);
  reprodutor.destruir();
});

test("agenda fontes sobrepostas e rampas de crossfade sincronizadas pelo AudioContext", async () => {
  const { reprodutor, fontes, ganhos, contexto, executarAgendamento } = criarTesteReprodutor();
  reprodutor.sincronizarAudios([{ idAudio: "loop", arquivo: "https://cdn.test/loop.mp3" }]);
  await reprodutor.definirVolume("loop", 70);
  await reprodutor.reproduzirPausar();

  contexto.currentTime = 5.1;
  executarAgendamento();
  assert.equal(fontes.length, 2);
  assert.equal(fontes[1].inicio, 8.03);
  assert.equal(fontes[0].parada, 10.03);
  assert.ok(ganhos.some((ganho) => ganho.gain.eventos.some(
    (evento) => evento.tipo === "ramp" && evento.valor === 0 && evento.tempo === 10.03,
  )));
  assert.ok(ganhos.some((ganho) => ganho.gain.eventos.some(
    (evento) => evento.tipo === "ramp" && evento.valor === 1 && evento.tempo === 10.03,
  )));
  reprodutor.destruir();
});

test("permite configurar a duração e atualiza o volume individual no meio da transição", async () => {
  const ambiente = criarAmbienteAudioFalso();
  const reprodutor = criarControladorReproducaoAudio({ ...ambiente.opcoes, tempoCrossfade: 1.25 });
  reprodutor.sincronizarAudios([{ idAudio: "configuravel", arquivo: "https://cdn.test/configuravel.mp3" }]);
  await reprodutor.definirVolume("configuravel", 30);
  await reprodutor.reproduzirPausar();
  ambiente.contexto.currentTime = 7.1;
  ambiente.opcoes.executarAgendamento();

  const envelope = ambiente.fontes[1].destino;
  const ganhoDaFaixa = ambiente.ganhos.find((ganho) => ganho.conectar === ambiente.ganhos[0]);
  await reprodutor.definirVolume("configuravel", 65);
  assert.ok(envelope.gain.eventos.some((evento) => evento.tipo === "ramp" && evento.tempo === 10.03));
  assert.equal(ganhoDaFaixa.gain.eventos.at(-1).valor, 0.65);
  reprodutor.destruir();
});

test("reduz o crossfade para áudio curto e mantém loops simultâneos independentes", async () => {
  const { reprodutor, fontes } = criarTesteReprodutor({ duracao: 2 });
  await reprodutor.reproduzirComposicao([
    { idAudio: "curto", arquivo: "https://cdn.test/curto.mp3", volume: 45 },
    { idAudio: "longo", arquivo: "https://cdn.test/longo.mp3", volume: 80 },
  ]);
  assert.equal(fontes.length, 2);
  assert.equal(reprodutor.getSnapshot().sonsAtivos, 2);
  reprodutor.destruir();
});

test("pausar e retomar suspende o contexto sem duplicar ou reiniciar as fontes", async () => {
  const { reprodutor, fontes, contexto } = criarTesteReprodutor();
  reprodutor.sincronizarAudios([{ idAudio: "som", arquivo: "https://cdn.test/som.mp3" }]);
  await reprodutor.definirVolume("som", 55);
  await reprodutor.reproduzirPausar();
  const fonteOriginal = fontes[0];
  await reprodutor.reproduzirPausar();
  assert.equal(contexto.estado, "suspended");
  await reprodutor.reproduzirPausar();
  assert.equal(contexto.estado, "running");
  assert.equal(fontes.length, 1);
  assert.equal(fontes[0], fonteOriginal);
  reprodutor.destruir();
});

test("zerar volume, parar e remover uma faixa encerram suas fontes", async () => {
  const { reprodutor, fontes } = criarTesteReprodutor();
  await reprodutor.reproduzirComposicao([
    { idAudio: "a", arquivo: "https://cdn.test/a.mp3", volume: 50 },
    { idAudio: "b", arquivo: "https://cdn.test/b.mp3", volume: 60 },
  ]);
  await reprodutor.definirVolume("a", 0);
  assert.ok(fontes[0].parada !== null);

  reprodutor.sincronizarAudios([{ idAudio: "b", arquivo: "https://cdn.test/b.mp3" }]);
  assert.ok(fontes[1].parada !== null);
  reprodutor.limparTudo();
  assert.equal(reprodutor.getSnapshot().tocando, false);
  assert.equal(reprodutor.getSnapshot().sonsAtivos, 0);
  reprodutor.destruir();
});

test("encerrar uma sessão preserva a composição e permite reproduzir novamente", async () => {
  const { reprodutor, fontes, contexto } = criarTesteReprodutor();
  reprodutor.sincronizarAudios([
    { idAudio: "chuva", arquivo: "https://cdn.test/chuva.mp3" },
    { idAudio: "vento", arquivo: "https://cdn.test/vento.mp3" },
  ]);
  await reprodutor.definirVolume("chuva", 35);
  await reprodutor.definirVolume("vento", 72);
  await reprodutor.reproduzirPausar();
  assert.equal(fontes.length, 2);

  reprodutor.pararReproducao();
  assert.equal(reprodutor.getSnapshot().tocando, false);
  assert.equal(reprodutor.getSnapshot().sonsAtivos, 2);
  assert.deepEqual(reprodutor.getSnapshot().volumes, { chuva: 35, vento: 72 });
  assert.ok(fontes.every((fonte) => fonte.parada !== null));
  assert.equal(contexto.estado, "suspended");

  assert.equal(await reprodutor.reproduzirPausar(), true);
  assert.equal(reprodutor.getSnapshot().tocando, true);
  assert.equal(fontes.length, 4);
  assert.deepEqual(reprodutor.getSnapshot().volumes, { chuva: 35, vento: 72 });
  reprodutor.destruir();
});

test("mostra erro quando o carregamento do buffer falha", async () => {
  const ambiente = criarAmbienteAudioFalso();
  ambiente.opcoes.buscarAudio = async () => ({ ok: false, arrayBuffer: async () => new ArrayBuffer(0) });
  const reprodutor = criarControladorReproducaoAudio(ambiente.opcoes);
  reprodutor.sincronizarAudios([{ idAudio: "quebrado", arquivo: "https://cdn.test/quebrado.mp3" }]);
  assert.equal(await reprodutor.definirVolume("quebrado", 90), true);
  assert.equal(await reprodutor.reproduzirPausar(), false);
  assert.match(reprodutor.getSnapshot().erroReproducao, /quebrado/);
  reprodutor.destruir();
});
