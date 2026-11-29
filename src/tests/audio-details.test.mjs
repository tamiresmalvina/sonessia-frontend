import test from "node:test";
import assert from "node:assert/strict";

import { obterDadosDetalhesAudio, urlFonteAudio } from "../utils/audio-details.js";

test("detalhes do áudio preservam os metadados do áudio selecionado", () => {
  const dados = obterDadosDetalhesAudio({
    idAudio: "audio-selecionado",
    titulo: "Pássaros",
    categoria: "Natureza",
    icone: "bird",
    descricao: "Som ambiente de pássaros cantando.",
    autor: "SignatureSoundsOrg",
    licenca: "CC0 1.0",
    fonte: "https://freesound.org/people/SignatureSoundsOrg",
    creditos: "Slow_Memory_80BPM by SignatureSoundsOrg — Freesound",
  });

  assert.deepEqual(dados, {
    titulo: "Pássaros",
    categoria: "Natureza",
    descricao: "Som ambiente de pássaros cantando.",
    autor: "SignatureSoundsOrg",
    licenca: "CC0 1.0",
    descricaoLicenca: "Domínio público",
    fonte: "https://freesound.org/people/SignatureSoundsOrg",
    creditos: "Slow_Memory_80BPM by SignatureSoundsOrg — Freesound",
    icone: "bird",
  });
});

test("detalhes omitem metadados ausentes e personalizados sem descrição inventada", () => {
  const dadosMinimos = obterDadosDetalhesAudio({ titulo: "Som", categoria: "" });
  const dadosPersonalizados = obterDadosDetalhesAudio({ titulo: "Som", licenca: "Uso autorizado pela artista" });

  assert.equal(dadosMinimos.titulo, "Som");
  assert.equal(dadosMinimos.categoria, "");
  assert.equal(dadosMinimos.descricao, "");
  assert.equal(dadosMinimos.autor, "");
  assert.equal(dadosMinimos.licenca, "");
  assert.equal(dadosMinimos.fonte, "");
  assert.equal(dadosMinimos.creditos, "");
  assert.equal(dadosPersonalizados.licenca, "Uso autorizado pela artista");
  assert.equal(dadosPersonalizados.descricaoLicenca, "");
});

test("fonte só é retornada como link para URLs HTTP ou HTTPS", () => {
  assert.equal(urlFonteAudio("https://example.com/audio"), "https://example.com/audio");
  assert.equal(urlFonteAudio("http://example.com/audio"), "http://example.com/audio");
  assert.equal(urlFonteAudio("  "), "");
  assert.equal(urlFonteAudio("javascript:alert(1)"), "");
  assert.equal(urlFonteAudio("não é URL"), "");
});
