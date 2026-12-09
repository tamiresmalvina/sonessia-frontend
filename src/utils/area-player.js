const ROTA_PLAYER = /^\/player\/[^/]+$/;
const ROTA_PLAYER_PAINEL = /^\/ambientes\/[^/]+$/;

export function playerPertenceAreaComum(location) {
  if (ROTA_PLAYER_PAINEL.test(location.pathname)) return false;
  return ROTA_PLAYER.test(location.pathname) && location.state?.area !== "painel";
}

export function deveInterromperPlayerAoSair(localizacaoAnterior, localizacaoAtual) {
  return playerPertenceAreaComum(localizacaoAnterior) &&
    !playerPertenceAreaComum(localizacaoAtual);
}
