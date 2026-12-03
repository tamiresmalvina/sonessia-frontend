import { useState, useEffect, useMemo, useCallback, useSyncExternalStore, useRef, useLayoutEffect } from "react";
import { PlayerContext } from "./PlayerContextInstance.js";
import { criarControladorReproducaoAudio } from "../services/reprodutor-audio.js";
import { ambienteService } from "../services/sons.service.js";
import { historicoReproducaoService } from "../services/historico-reproducao.service.js";
import { iniciarReproducaoComHistorico } from "../services/iniciar-reproducao-com-historico.js";
import { useAuth } from "./useAuth.js";
import { useSessionTimer } from "../components/timer/useSessionTimer.js";

export function PlayerProvider({ children }) {
  const { token, usuario } = useAuth();
  const [controlador] = useState(criarControladorReproducaoAudio);
  const authSessaoRef = useRef({ token, idUsuario: usuario?.id, geracao: 0 });
  const registrosPendentesRef = useRef(new Map());

  useLayoutEffect(() => {
    if (
      authSessaoRef.current.token !== token ||
      authSessaoRef.current.idUsuario !== usuario?.id
    ) {
      authSessaoRef.current = {
        token,
        idUsuario: usuario?.id,
        geracao: authSessaoRef.current.geracao + 1,
      };
    }
  }, [token, usuario?.id]);

  const estado = useSyncExternalStore(
    controlador.subscribe,
    controlador.getSnapshot,
    controlador.getSnapshot,
  );

  const [ambienteAtual, setAmbienteAtual] = useState(null);
  const [colecaoAtual, setColecaoAtual] = useState(null);
  const [tempoSegundos, setTempoSegundos] = useState(0);
  const [carregandoAmbiente, setCarregandoAmbiente] = useState(false);
  const [erroAmbiente, setErroAmbiente] = useState("");

  // Contador de tempo decorrido efetivo
  useEffect(() => {
    if (!estado.tocando) return undefined;
    const intervalo = setInterval(() => {
      setTempoSegundos((atual) => atual + 1);
    }, 1000);
    return () => clearInterval(intervalo);
  }, [estado.tocando]);

  // Temporizador de sessão integrado
  const timer = useSessionTimer(estado.tocando, {
    onPause: () => controlador.reproduzirPausar(),
    onResume: () => controlador.reproduzirPausar(),
    onFinish: () => controlador.pararReproducao(),
  });

  const reproduzirPausar = useCallback(() => {
    return controlador.reproduzirPausar();
  }, [controlador]);

  // Destruição segura ao desmontar a aplicação
  useEffect(() => () => controlador.destruir(), [controlador]);

  /**
   * Inicia a reprodução de um ambiente sonoro.
   * Aceita tanto um objeto de ambiente completo quanto um ID string.
   */
  const tocarAmbiente = useCallback(
    async (ambienteOuId, { manterColecao = false } = {}) => {
      const sessaoAoIniciar = authSessaoRef.current;
      setErroAmbiente("");
      let amb = ambienteOuId;

      // Se já estiver tocando o mesmo ambiente por objeto
      if (
        amb &&
        typeof amb === "object" &&
        ambienteAtual?.idAmbienteSonoro === amb.idAmbienteSonoro
      ) {
        if (!estado.tocando) {
          void controlador.reproduzirPausar();
        }
        return amb;
      }

      // Se foi passado um ID ou um objeto sem os áudios associados
      if (typeof amb === "string" || !Array.isArray(amb?.audios) || amb.audios.length === 0) {
        const id = typeof amb === "string" ? amb : amb?.idAmbienteSonoro;
        if (!id) return null;

        if (ambienteAtual?.idAmbienteSonoro === id) {
          if (!estado.tocando) void controlador.reproduzirPausar();
          return ambienteAtual;
        }

        setCarregandoAmbiente(true);
        try {
          let resposta = null;
          if (token) {
            try {
              resposta = await ambienteService.obterAmbiente(token, id);
            } catch {
              // Não encontrado em ambientes personalizados, tenta na pública
            }
          }

          if (!resposta?.ambiente) {
            resposta = await ambienteService.obterAmbientePublico(id);
          }

          if (!resposta?.ambiente) {
            throw new Error("Ambiente sonoro não encontrado.");
          }

          amb = resposta.ambiente;
        } catch (erro) {
          const msg =
            erro?.mensagem ||
            erro?.message ||
            "Não foi possível carregar os dados do ambiente sonoro.";
          setErroAmbiente(msg);
          setCarregandoAmbiente(false);
          throw erro;
        } finally {
          setCarregandoAmbiente(false);
        }
      }

      if (!manterColecao) setColecaoAtual(null);
      setAmbienteAtual(amb);
      setTempoSegundos(0);
      timer.cancel();

      const audiosComposicao = Array.isArray(amb?.audios) ? amb.audios : [];
      if (audiosComposicao.length > 0) {
        await iniciarReproducaoComHistorico({
          iniciar: () => controlador.reproduzirComposicao(audiosComposicao),
          registrar: (tokenAcesso, idAmbienteSonoro) =>
            historicoReproducaoService.registrar(tokenAcesso, idAmbienteSonoro),
          token: sessaoAoIniciar.token,
          idAmbienteSonoro: amb.idAmbienteSonoro,
          chaveSessao: sessaoAoIniciar.geracao,
          sessaoVigente: () =>
            authSessaoRef.current.geracao === sessaoAoIniciar.geracao &&
            authSessaoRef.current.token === sessaoAoIniciar.token &&
            authSessaoRef.current.idUsuario === sessaoAoIniciar.idUsuario &&
            Boolean(sessaoAoIniciar.idUsuario),
          registrosPendentes: registrosPendentesRef.current,
        });
      }

      return amb;
    },
    [ambienteAtual, estado.tocando, token, controlador, timer],
  );

  const iniciarColecao = useCallback(async (colecao, ambientes) => {
    if (!Array.isArray(ambientes) || ambientes.length === 0) return null;
    const sequencia = ambientes.map((ambiente) => ({
      ...ambiente,
      idAmbienteSonoro: ambiente.idAmbienteSonoro ?? ambiente.id,
    }));
    setColecaoAtual({ id: colecao.idColecao, nome: colecao.nome, ambientes: sequencia });
    try {
      return await tocarAmbiente(sequencia[0], { manterColecao: true });
    } catch {
      setColecaoAtual(null);
      return null;
    }
  }, [tocarAmbiente]);

  /**
   * Encerra completamente a reprodução atual e remove o player compacto.
   */
  const encerrarReproducao = useCallback(() => {
    controlador.limparTudo();
    setAmbienteAtual(null);
    setColecaoAtual(null);
    setTempoSegundos(0);
    setErroAmbiente("");
    timer.cancel();
  }, [controlador, timer]);

  const value = useMemo(
    () => ({
      ambienteAtual,
      colecaoAtual,
      setAmbienteAtual,
      carregandoAmbiente,
      erroAmbiente,
      tempoSegundos,
      setTempoSegundos,
      timer,
      tocando: estado.tocando,
      volumeGeral: estado.volumeGeral,
      volumes: estado.volumes,
      erroReproducao: estado.erroReproducao,
      sonsAtivos: estado.sonsAtivos,
      tocarAmbiente,
      iniciarColecao,
      reproduzirPausar,
      definirVolume: controlador.definirVolume,
      definirVolumeGeral: controlador.definirVolumeGeral,
      encerrarReproducao,
      limparTudo: controlador.limparTudo,
      pararReproducao: controlador.pararReproducao,
      controlador,
    }),
    [
      ambienteAtual,
      colecaoAtual,
      carregandoAmbiente,
      erroAmbiente,
      tempoSegundos,
      timer,
      estado,
      tocarAmbiente,
      iniciarColecao,
      controlador,
      reproduzirPausar,
      encerrarReproducao,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
}
