const CROSSFADE_PADRAO_SEGUNDOS = 2;
const ANTECEDENCIA_AGENDAMENTO_SEGUNDOS = 3;
const INTERVALO_AGENDAMENTO_MS = 250;

function limitarVolume(valor) {
  return Math.max(0, Math.min(100, Number(valor) || 0));
}

function criarAudioContexto() {
  const Construtor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Construtor) {
    throw new Error("Este navegador não oferece suporte à Web Audio API.");
  }
  return new Construtor();
}

export function criarControladorReproducaoAudio(opcoes = {}) {
  const {
    criarContexto = criarAudioContexto,
    buscarAudio = (...args) => globalThis.fetch(...args),
    tempoCrossfade = CROSSFADE_PADRAO_SEGUNDOS,
    agendarIntervalo = globalThis.setInterval,
    cancelarIntervalo = globalThis.clearInterval,
  } = opcoes;

  const elementos = new Map();
  const assinantes = new Set();
  let contexto = null;
  let ganhoMestre = null;
  let temporizadorAgendamento = null;
  let tocando = false;
  let volumes = {};
  let volumeGeral = 100;
  let erroReproducao = "";
  let operacao = 0;
  let snapshot = criarSnapshot();

  function criarSnapshot() {
    return {
      tocando,
      volumes: { ...volumes },
      volumeGeral,
      erroReproducao,
      sonsAtivos: Object.values(volumes).filter((volume) => volume > 0).length,
    };
  }

  function publicar() {
    snapshot = criarSnapshot();
    assinantes.forEach((assinante) => assinante());
  }

  function obterContexto() {
    if (!contexto) {
      contexto = criarContexto();
      ganhoMestre = contexto.createGain();
      ganhoMestre.gain.value = volumeGeral / 100;
      ganhoMestre.connect(contexto.destination);
    }
    return contexto;
  }

  function atualizarGanho(registro) {
    if (!registro?.ganhoFaixa || !contexto) return;
    const valor = (volumes[registro.idAudio] || 0) / 100;
    registro.ganhoFaixa.gain.setTargetAtTime?.(valor, contexto.currentTime, 0.015);
    if (!registro.ganhoFaixa.gain.setTargetAtTime) {
      registro.ganhoFaixa.gain.setValueAtTime(valor, contexto.currentTime);
    }
  }

  function pararFontes(registro) {
    registro.fontes.forEach(({ source, envelope }) => {
      try {
        source.stop();
      } catch {
        // A fonte pode já ter terminado ou sido encerrada.
      }
      source.disconnect?.();
      envelope.disconnect?.();
    });
    registro.fontes.clear();
    registro.ultimaFonte = null;
    registro.proximoInicio = 0;
    registro.ativo = false;
  }

  function criarFonte(registro, buffer, inicio, primeiraFonte = false) {
    const ctx = contexto;
    const fonte = ctx.createBufferSource();
    const envelope = ctx.createGain();
    const duracao = buffer.duration;
    const crossfade = Math.min(Math.max(0, Number(tempoCrossfade) || 0), duracao / 2);
    const intervalo = duracao - crossfade;

    fonte.buffer = buffer;
    fonte.connect(envelope);
    envelope.connect(registro.ganhoFaixa);
    if (primeiraFonte) {
      envelope.gain.setValueAtTime(1, inicio);
    } else {
      envelope.gain.setValueAtTime(0, inicio);
      envelope.gain.linearRampToValueAtTime(1, inicio + crossfade);
      const anterior = registro.ultimaFonte;
      anterior.envelope.gain.setValueAtTime(1, inicio);
      anterior.envelope.gain.linearRampToValueAtTime(0, inicio + crossfade);
      anterior.source.stop(inicio + crossfade);
    }

    const entrada = { source: fonte, envelope };
    registro.fontes.add(entrada);
    registro.ultimaFonte = entrada;
    registro.proximoInicio = inicio + intervalo;
    registro.ativo = true;
    fonte.onended = () => {
      registro.fontes.delete(entrada);
      fonte.disconnect?.();
      envelope.disconnect?.();
    };
    fonte.start(inicio);
    fonte.stop(inicio + duracao);
  }

  function agendarProximasFontes(registro) {
    if (!tocando || !registro.ativo || !registro.buffer) return;
    const limite = contexto.currentTime + ANTECEDENCIA_AGENDAMENTO_SEGUNDOS;
    while (registro.proximoInicio <= limite) {
      criarFonte(registro, registro.buffer, registro.proximoInicio);
    }
  }

  function iniciarAgendamento() {
    if (temporizadorAgendamento !== null) return;
    temporizadorAgendamento = agendarIntervalo(() => {
      elementos.forEach(agendarProximasFontes);
    }, INTERVALO_AGENDAMENTO_MS);
  }

  function pararAgendamento() {
    if (temporizadorAgendamento === null) return;
    cancelarIntervalo(temporizadorAgendamento);
    temporizadorAgendamento = null;
  }

  async function obterBuffer(registro) {
    if (registro.buffer) return registro.buffer;
    if (!registro.carregamento) {
      registro.carregamento = (async () => {
        const resposta = await buscarAudio(registro.url);
        if (!resposta.ok) throw new Error("Falha ao baixar o arquivo de áudio.");
        const dados = await resposta.arrayBuffer();
        registro.buffer = await contexto.decodeAudioData(dados);
        if (!(registro.buffer.duration > 0)) {
          throw new Error("O arquivo de áudio não possui duração válida.");
        }
        return registro.buffer;
      })().catch((erro) => {
        registro.carregamento = null;
        throw erro;
      });
    }
    return registro.carregamento;
  }

  function informarFalha(idAudio, detalhe) {
    erroReproducao =
      `Não foi possível carregar ou reproduzir o áudio "${idAudio}".` +
      (detalhe ? ` ${detalhe}` : " Verifique o arquivo ou tente novamente.");
    publicar();
  }

  function inicializarAudio(idAudio, url) {
    if (typeof idAudio !== "string" || !idAudio.trim()) {
      throw new Error("O áudio recebido não possui um identificador válido.");
    }
    if (typeof url !== "string" || !url.trim()) {
      throw new Error(`O áudio "${idAudio}" não possui uma URL válida.`);
    }

    const existente = elementos.get(idAudio);
    if (existente?.url === url) return;

    const volumeAnterior = volumes[idAudio] || 0;
    if (existente) {
      pararFontes(existente);
      existente.ganhoFaixa?.disconnect?.();
    }

    const registro = {
      idAudio,
      url,
      buffer: null,
      carregamento: null,
      ganhoFaixa: null,
      fontes: new Set(),
      ultimaFonte: null,
      proximoInicio: 0,
      ativo: false,
    };
    elementos.set(idAudio, registro);
    volumes = { ...volumes, [idAudio]: volumeAnterior };
    publicar();

    if (tocando && volumeAnterior > 0) {
      void iniciarFaixa(registro, operacao);
    }
  }

  async function iniciarFaixa(registro, idOperacao) {
    try {
      const ctx = obterContexto();
      if (!registro.ganhoFaixa) {
        registro.ganhoFaixa = ctx.createGain();
        registro.ganhoFaixa.connect(ganhoMestre);
      }
      atualizarGanho(registro);
      await ctx.resume();
      const buffer = await obterBuffer(registro);
      if (
        idOperacao !== operacao ||
        !tocando ||
        elementos.get(registro.idAudio) !== registro ||
        volumes[registro.idAudio] <= 0
      ) return false;

      if (!registro.ativo) {
        criarFonte(registro, buffer, ctx.currentTime + 0.03, true);
      }
      iniciarAgendamento();
      return true;
    } catch (erro) {
      if (idOperacao === operacao && elementos.get(registro.idAudio) === registro) {
        informarFalha(registro.idAudio, erro?.message);
      }
      return false;
    }
  }

  async function iniciarAtivos() {
    const ativos = Object.entries(volumes)
      .filter(([idAudio, volume]) => volume > 0 && elementos.has(idAudio))
      .map(([idAudio]) => elementos.get(idAudio));
    if (ativos.length === 0) {
      tocando = false;
      publicar();
      return false;
    }

    const idOperacao = ++operacao;
    erroReproducao = "";
    tocando = true;
    publicar();
    const resultados = await Promise.all(ativos.map((registro) => iniciarFaixa(registro, idOperacao)));
    if (idOperacao !== operacao) return false;
    if (!resultados.some(Boolean)) {
      tocando = false;
      pararAgendamento();
    }
    publicar();
    return resultados.some(Boolean);
  }

  async function reproduzirPausar() {
    if (tocando) {
      operacao += 1;
      tocando = false;
      pararAgendamento();
      try {
        await contexto?.suspend();
      } catch {
        // As fontes são suspensas junto com o relógio do AudioContext.
      }
      publicar();
      return false;
    }
    return iniciarAtivos();
  }

  async function definirVolume(idAudio, novoVolume) {
    const registro = elementos.get(idAudio);
    if (!registro) {
      informarFalha(idAudio);
      return false;
    }

    const volume = limitarVolume(novoVolume);
    volumes = { ...volumes, [idAudio]: volume };
    if (volume > 0 && tocando) {
      const ctx = obterContexto();
      if (!registro.ganhoFaixa) {
        registro.ganhoFaixa = ctx.createGain();
        registro.ganhoFaixa.connect(ganhoMestre);
      }
      atualizarGanho(registro);
      erroReproducao = "";
      publicar();
      return iniciarFaixa(registro, operacao);
    }
    atualizarGanho(registro);
    if (volume === 0 && registro.ativo) pararFontes(registro);
    if (volume === 0 && !Object.values(volumes).some((item) => item > 0)) {
      operacao += 1;
      tocando = false;
      pararAgendamento();
      await contexto?.suspend();
    }
    erroReproducao = "";
    publicar();
    return true;
  }

  function definirVolumeGeral(novoVolume) {
    volumeGeral = limitarVolume(novoVolume);
    if (ganhoMestre && contexto) {
      ganhoMestre.gain.setTargetAtTime?.(volumeGeral / 100, contexto.currentTime, 0.015);
      if (!ganhoMestre.gain.setTargetAtTime) {
        ganhoMestre.gain.setValueAtTime(volumeGeral / 100, contexto.currentTime);
      }
    }
    publicar();
  }

  function sincronizarAudios(audios) {
    if (!Array.isArray(audios)) {
      throw new Error("A API não retornou uma lista válida de áudios.");
    }

    const idsRecebidos = new Set();
    for (const audio of audios) {
      if (typeof audio?.idAudio !== "string" || typeof audio?.arquivo !== "string") {
        throw new Error("A API retornou um áudio sem idAudio ou arquivo válido.");
      }
      idsRecebidos.add(audio.idAudio);
      inicializarAudio(audio.idAudio, audio.arquivo);
    }

    for (const [idAudio, registro] of elementos) {
      if (!idsRecebidos.has(idAudio)) {
        pararFontes(registro);
        registro.ganhoFaixa?.disconnect?.();
        elementos.delete(idAudio);
        const restantes = { ...volumes };
        delete restantes[idAudio];
        volumes = restantes;
      }
    }
    if (tocando && !Object.values(volumes).some((volume) => volume > 0)) {
      operacao += 1;
      tocando = false;
      pararAgendamento();
    }
    publicar();
  }

  async function reproduzirComposicao(itens) {
    if (!Array.isArray(itens)) {
      throw new Error("A composição do ambiente não contém uma lista de áudios.");
    }

    operacao += 1;
    tocando = false;
    pararAgendamento();
    await contexto?.suspend();
    elementos.forEach((registro) => pararFontes(registro));

    const volumesComposicao = {};
    const falhas = [];
    for (const item of itens) {
      const idAudio = item?.idAudio;
      const url = item?.arquivo || item?.audio?.arquivo;
      if (typeof idAudio !== "string" || typeof url !== "string" || !url.trim()) {
        falhas.push("um áudio sem identificador ou arquivo válido");
        continue;
      }
      inicializarAudio(idAudio, url);
      volumesComposicao[idAudio] = limitarVolume(item.volume);
    }

    volumes = Object.fromEntries(
      [...elementos.keys()].map((idAudio) => [idAudio, volumesComposicao[idAudio] || 0]),
    );
    elementos.forEach(atualizarGanho);
    erroReproducao = falhas.length
      ? `Não foi possível carregar ${falhas.join(", ")} nesta composição.`
      : "";
    publicar();

    if (Object.values(volumesComposicao).every((volume) => volume === 0)) {
      if (!erroReproducao) erroReproducao = "Este ambiente não possui áudios com volume ativo.";
      publicar();
      return false;
    }
    return iniciarAtivos();
  }

  // Encerra a sessão atual, preservando a composição, os volumes e os buffers
  // para que o mesmo controlador possa iniciar uma nova reprodução.
  function pararReproducao() {
    operacao += 1;
    pararAgendamento();
    elementos.forEach((registro) => pararFontes(registro));
    tocando = false;
    erroReproducao = "";
    void contexto?.suspend();
    publicar();
  }

  function limparTudo() {
    pararReproducao();
    volumes = Object.fromEntries([...elementos.keys()].map((idAudio) => [idAudio, 0]));
    publicar();
  }

  function destruir() {
    operacao += 1;
    pararAgendamento();
    elementos.forEach((registro) => {
      pararFontes(registro);
      registro.ganhoFaixa?.disconnect?.();
    });
    elementos.clear();
    assinantes.clear();
    ganhoMestre?.disconnect?.();
    void contexto?.close();
    contexto = null;
    ganhoMestre = null;
  }

  return {
    subscribe(assinante) {
      assinantes.add(assinante);
      return () => assinantes.delete(assinante);
    },
    getSnapshot() { return snapshot; },
    inicializarAudio,
    sincronizarAudios,
    reproduzirPausar,
    reproduzirComposicao,
    definirVolume,
    definirVolumeGeral,
    pararReproducao,
    limparTudo,
    destruir,
  };
}
