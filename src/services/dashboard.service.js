import { requisicaoApi } from "./api.js";

export const dashboardService = {
  async obterVisaoGeral(tokenAcesso, dias = 30) {
    const consulta = new URLSearchParams({ dias: String(dias) });
    return requisicaoApi(`/dashboard?${consulta}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },
};
