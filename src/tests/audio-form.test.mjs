import test from "node:test";
import assert from "node:assert/strict";

import { criarFormularioEdicaoAudio, fonteLegadaPreservada, validarFonteAudio } from "../utils/audio-form.js";

test("formulário de edição restaura o ícone recebido da API", () => {
  const formulario = criarFormularioEdicaoAudio({
    idAudio: "audio-1",
    titulo: "Chuva",
    categoria: "Natureza",
    fonte: "https://freesound.org/s/123456/",
    licenca: "CC BY 4.0",
    autor: "SignatureSoundsOrg",
    creditos: "Faixa por SignatureSoundsOrg",
    descricao: null,
    icone: "cloud-rain",
  });

  assert.equal(formulario.icone, "cloud-rain");
  assert.equal(formulario.titulo, "Chuva");
  assert.equal(formulario.licenca, "CC BY 4.0");
  assert.equal(formulario.autor, "SignatureSoundsOrg");
  assert.equal(formulario.creditos, "Faixa por SignatureSoundsOrg");
  assert.equal(formulario.arquivo, null);
  assert.equal("tituloOriginal" in formulario, false);
});

test("formulário de edição mantém vazia a seleção quando o áudio não tem ícone", () => {
  const formulario = criarFormularioEdicaoAudio({
    titulo: "Som",
    categoria: "Natureza",
    fonte: "",
    licenca: "Uso autorizado pela artista",
    icone: null,
  });

  assert.equal(formulario.icone, "");
  assert.equal(formulario.licenca, "__outra__");
  assert.equal(formulario.licencaPersonalizada, "Uso autorizado pela artista");
});

test("validarFonteAudio aceita campo vazio e URLs HTTP ou HTTPS", () => {
  assert.equal(validarFonteAudio(""), true);
  assert.equal(validarFonteAudio("https://freesound.org/s/123456/"), true);
  assert.equal(validarFonteAudio("http://example.com/audio"), true);
  assert.equal(validarFonteAudio("javascript:alert(1)"), false);
  assert.equal(validarFonteAudio("endereço inválido"), false);
});

test("fonte legada inválida é preservada somente enquanto não for alterada", () => {
  assert.equal(fonteLegadaPreservada("Domínio público", "Domínio público"), true);
  assert.equal(fonteLegadaPreservada("Domínio público", "https://example.com/audio"), false);
  assert.equal(fonteLegadaPreservada("https://example.com/audio", "https://example.com/audio"), false);
  assert.equal(fonteLegadaPreservada("Domínio público", ""), false);
});
