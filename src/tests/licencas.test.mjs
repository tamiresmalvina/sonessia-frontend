import test from "node:test";
import assert from "node:assert/strict";
import { OPCOES_LICENCA, OPCAO_OUTRA_LICENCA } from "../data/licencas.js";

test("opções de licença compartilhadas preservam identificadores do cadastro de áudio", () => {
  assert.deepEqual(OPCOES_LICENCA.map(([valor]) => valor), [
    "CC0 1.0",
    "CC BY 4.0",
    "CC BY-SA 4.0",
    "CC BY-NC 4.0",
    "CC BY-NC-SA 4.0",
    "CC BY-ND 4.0",
    "CC BY-NC-ND 4.0",
    "Licença comercial / própria",
  ]);
  assert.deepEqual(OPCAO_OUTRA_LICENCA, ["Outra", "Outra"]);
});
