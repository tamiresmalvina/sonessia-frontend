import { requisicaoApi } from './api.js';

/**
 * Serviço de áudios da API Sonessia.
 * Endpoint público ou administrativo: GET /audios
 */
export const audioService = {
  /**
   * Lista áudios publicados publicamente ou todos os áudios quando recebe token ADMIN.
   * Retorna DTOs com idAudio, titulo, descricao, categoria, icone, arquivo,
   * fonte, licenca, autor e creditos.
   *
   * @returns {Promise<{ audios: Array }>}
   */
  async listarAudios(tokenAcesso) {
    return requisicaoApi('/audios', {
      method: 'GET',
      headers: tokenAcesso ? { Authorization: `Bearer ${tokenAcesso}` } : {},
      semAutenticacao: !tokenAcesso,
    });
  },

  /**
   * Obtém detalhes de um áudio específico.
   * @param {string} idAudio
   * @returns {Promise<{ audio: object }>}
   */
  async obterAudio(idAudio) {
    return requisicaoApi(`/audios/${idAudio}`, { method: 'GET', semAutenticacao: true });
  },

  async criarAudio(tokenAcesso, metadados, arquivo) {
    const formulario = new FormData();
    formulario.append("metadados", JSON.stringify(metadados));
    formulario.append("arquivo", arquivo, arquivo.name);

    return requisicaoApi("/audios", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: formulario,
    });
  },

  async atualizarAudio(tokenAcesso, idAudio, metadados) {
    return requisicaoApi(`/audios/${encodeURIComponent(idAudio)}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: JSON.stringify(metadados),
    });
  },

  async substituirArquivoAudio(tokenAcesso, idAudio, arquivo) {
    const formulario = new FormData();
    formulario.append("arquivo", arquivo, arquivo.name);
    return requisicaoApi(`/audios/${encodeURIComponent(idAudio)}/arquivo`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: formulario,
    });
  },

  async excluirAudio(tokenAcesso, idAudio) {
    return requisicaoApi(`/audios/${encodeURIComponent(idAudio)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },

  async alterarPublicacaoAudio(tokenAcesso, idAudio, publicado) {
    return requisicaoApi(`/audios/${encodeURIComponent(idAudio)}/publicacao`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: JSON.stringify({ publicado }),
    });
  },
};

/**
 * Serviço de ambientes sonoros da API Sonessia.
 */
export const ambienteService = {
  /**
   * Cria um novo ambiente sonoro (autenticado).
   * Endpoint: POST /ambientes-sonoros
   *
   * @param {string} tokenAcesso
   * @param {{ nome: string, descricao?: string | null, idCategoria: string, audios: Array<{ idAudio: string, volume: number }> }} dados
   * @returns {Promise<{ mensagem: string, ambienteSonoro: object }>}
   */
  async criarAmbiente(tokenAcesso, dados) {
    return requisicaoApi('/ambientes-sonoros', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: JSON.stringify(dados),
    });
  },

  /**
   * Cria um novo ambiente sonoro com imagem de capa opcional via multipart/form-data.
   * @param {string} tokenAcesso
   * @param {{ nome: string, descricao?: string | null, idCategoria: string, audios: Array }} dados
   * @param {File | null} arquivoImagem
   */
  async criarAmbienteComImagem(tokenAcesso, dados, arquivoImagem) {
    const formulario = new FormData();
    formulario.append('metadados', JSON.stringify(dados));
    if (arquivoImagem) {
      formulario.append('imagem', arquivoImagem, arquivoImagem.name);
    }
    return requisicaoApi('/ambientes-sonoros', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: formulario,
    });
  },

  /**
   * Lista os ambientes sonoros do usuário autenticado.
   * @param {string} tokenAcesso
   * @returns {Promise<{ ambientesSonoros: Array }>}
   */
  async listarAmbientes(tokenAcesso) {
    return requisicaoApi('/ambientes-sonoros', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },

  /**
   * Obtém os detalhes de um ambiente sonoro do usuário autenticado por ID.
   * @param {string} tokenAcesso
   * @param {string} idAmbienteSonoro
   * @returns {Promise<{ ambiente: object }>}
   */
  async obterAmbiente(tokenAcesso, idAmbienteSonoro) {
    return requisicaoApi(`/ambientes-sonoros/${encodeURIComponent(idAmbienteSonoro)}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },

  /**
   * Atualiza um ambiente sonoro personalizado do usuário autenticado por ID.
   * Endpoint: PATCH /ambientes-sonoros/:idAmbienteSonoro
   * @param {string} tokenAcesso
   * @param {string} idAmbienteSonoro
   * @param {{ nome?: string, descricao?: string | null, idCategoria?: string, audios?: Array<{ idAudio: string, volume: number }> }} dados
   * @returns {Promise<{ mensagem: string, ambiente: object }>}
   */
  async atualizarAmbiente(tokenAcesso, idAmbienteSonoro, dados) {
    return requisicaoApi(`/ambientes-sonoros/${encodeURIComponent(idAmbienteSonoro)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: JSON.stringify(dados),
    });
  },

  /**
   * Exclui um ambiente sonoro personalizado do usuário autenticado por ID.
   * Endpoint: DELETE /ambientes-sonoros/:idAmbienteSonoro
   * @param {string} tokenAcesso
   * @param {string} idAmbienteSonoro
   * @returns {Promise<{ mensagem: string }>}
   */
  async excluirAmbiente(tokenAcesso, idAmbienteSonoro) {
    return requisicaoApi(`/ambientes-sonoros/${encodeURIComponent(idAmbienteSonoro)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },

  /**
   * Lista os ambientes pré-configurados públicos.
   * Retorna { ambientes: Array } com os áudios associados por idAudio.
   * @returns {Promise<{ ambientes: Array }>}
   */
  async listarAmbientesPublicos() {
    return requisicaoApi('/ambientes-sonoros/publicos', { method: 'GET' });
  },

  /**
   * Obtém os detalhes de um ambiente pré-configurado público por ID.
   * Retorna { ambiente: object } com os áudios associados e volumes configurados.
   * @param {string} idAmbienteSonoro
   * @returns {Promise<{ ambiente: object }>}
   */
  async obterAmbientePublico(idAmbienteSonoro) {
    return requisicaoApi(
      `/ambientes-sonoros/publicos/${encodeURIComponent(idAmbienteSonoro)}`,
      { method: 'GET' },
    );
  },

  async listarAmbientesPreConfigurados(tokenAcesso, filtros = {}) {
    const parametros = new URLSearchParams();
    if (filtros.idCategoria) parametros.set("idCategoria", filtros.idCategoria);
    if (typeof filtros.publicado === "boolean") {
      parametros.set("publicado", String(filtros.publicado));
    }
    const consulta = parametros.toString();
    return requisicaoApi(`/ambientes-sonoros/pre-configurados${consulta ? `?${consulta}` : ""}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
    });
  },

  async obterAmbientePreConfigurado(tokenAcesso, idAmbienteSonoro) {
    return requisicaoApi(
      `/ambientes-sonoros/pre-configurados/${encodeURIComponent(idAmbienteSonoro)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${tokenAcesso}` },
      },
    );
  },

  async criarAmbientePreConfigurado(tokenAcesso, dados) {
    return requisicaoApi("/ambientes-sonoros/pre-configurados", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: JSON.stringify(dados),
    });
  },

  async criarAmbientePreConfiguradoComImagem(tokenAcesso, dados, arquivoImagem) {
    const formulario = new FormData();
    formulario.append("metadados", JSON.stringify(dados));
    formulario.append("imagem", arquivoImagem, arquivoImagem.name);
    return requisicaoApi("/ambientes-sonoros/pre-configurados", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenAcesso}` },
      body: formulario,
    });
  },

  async atualizarAmbientePreConfigurado(tokenAcesso, idAmbienteSonoro, dados) {
    return requisicaoApi(
      `/ambientes-sonoros/pre-configurados/${encodeURIComponent(idAmbienteSonoro)}`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenAcesso}` },
        body: JSON.stringify(dados),
      },
    );
  },

  async atualizarAmbientePreConfiguradoComImagem(tokenAcesso, idAmbienteSonoro, dados, arquivoImagem) {
    const formulario = new FormData();
    formulario.append("metadados", JSON.stringify(dados));
    if (arquivoImagem) {
      formulario.append("imagem", arquivoImagem, arquivoImagem.name);
    }
    return requisicaoApi(
      `/ambientes-sonoros/pre-configurados/${encodeURIComponent(idAmbienteSonoro)}`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenAcesso}` },
        body: formulario,
      },
    );
  },

  async alterarPublicacaoAmbientePreConfigurado(tokenAcesso, idAmbienteSonoro, publicado) {
    return requisicaoApi(
      `/ambientes-sonoros/pre-configurados/${encodeURIComponent(idAmbienteSonoro)}/publicacao`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenAcesso}` },
        body: JSON.stringify({ publicado }),
      },
    );
  },

  async excluirAmbientePreConfigurado(tokenAcesso, idAmbienteSonoro) {
    return requisicaoApi(
      `/ambientes-sonoros/pre-configurados/${encodeURIComponent(idAmbienteSonoro)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenAcesso}` },
      },
    );
  },
};
