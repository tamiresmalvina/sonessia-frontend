import test from "node:test";
import assert from "node:assert/strict";
import {
  deveInterromperPlayerAoSair,
  playerPertenceAreaComum,
} from "../utils/area-player.js";

test("a rota pública do player pertence à área comum mesmo com sessão autenticada", () => {
  assert.equal(
    playerPertenceAreaComum({ pathname: "/player/ambiente-1", state: null, autenticado: true }),
    true,
  );
});

test("a navegação marcada como painel não pertence à área comum", () => {
  assert.equal(
    playerPertenceAreaComum({ pathname: "/player/ambiente-1", state: { area: "painel" } }),
    false,
  );
});

test("a rota legada do player usada pelo painel não pertence à área comum", () => {
  assert.equal(
    playerPertenceAreaComum({ pathname: "/ambientes/ambiente-1", state: null }),
    false,
  );
});

test("outras rotas não são interpretadas como player da área comum", () => {
  assert.equal(playerPertenceAreaComum({ pathname: "/comum", state: null }), false);
});

test("a saída do player comum interrompe a reprodução sem depender da autenticação", () => {
  const playerComum = { pathname: "/player/ambiente-1", state: null };
  const outraTela = { pathname: "/", state: null };
  assert.equal(deveInterromperPlayerAoSair(playerComum, outraTela), true);
});

test("a navegação entre telas do painel não solicita interrupção automática", () => {
  const playerPainel = { pathname: "/player/ambiente-1", state: { area: "painel" } };
  const telaPainel = { pathname: "/comum/ambientes", state: null };
  assert.equal(deveInterromperPlayerAoSair(playerPainel, telaPainel), false);
});

test("a passagem do player comum para o painel interrompe a reprodução comum", () => {
  const playerComum = { pathname: "/player/ambiente-1", state: null };
  const playerPainel = { pathname: "/player/ambiente-1", state: { area: "painel" } };
  assert.equal(deveInterromperPlayerAoSair(playerComum, playerPainel), true);
});
