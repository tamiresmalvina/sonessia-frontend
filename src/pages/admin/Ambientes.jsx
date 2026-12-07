import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/useAuth.js";
import { ambienteService } from "../../services/sons.service.js";
import { ambienteDuplicado } from "../../utils/ambiente-duplicado.js";
import ModalAmbienteComposer from "../../components/ModalAmbienteComposer.jsx";

function Alerta({ tipo, mensagem, onFechar }) {
  if (!mensagem) return null;
  const sucesso = tipo === "sucesso";
  const Icone = sucesso ? Check : AlertCircle;

  return (
    <div
      role={sucesso ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        sucesso
          ? "border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300"
          : "border-rose-200 bg-rose-50/80 text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300"
      }`}
    >
      <Icone size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span className="flex-1 leading-relaxed">{mensagem}</span>
      {onFechar && (
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar mensagem"
          className="rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ModalExclusaoAmbiente({ ambiente, erro, excluindo, onFechar, onConfirmar }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !excluindo) onFechar();
      }}
    >
      <section role="alertdialog" aria-modal="true" aria-labelledby="excluir-ambiente-titulo" className="w-full max-w-md rounded-2xl border border-line-subtle bg-surface p-6 shadow-2xl sm:p-7">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          <Trash2 size={20} aria-hidden="true" />
        </div>
        <h2 id="excluir-ambiente-titulo" className="text-lg font-bold tracking-tight text-fg">Excluir ambiente pronto?</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-2">
          O ambiente <span className="font-semibold text-fg">“{ambiente.nome}”</span> será removido permanentemente. Esta ação não pode ser desfeita.
        </p>
        {erro && <div className="mt-4"><Alerta tipo="erro" mensagem={erro} /></div>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onFechar} disabled={excluindo} className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-5 text-sm font-medium text-fg-2 hover:bg-surface-hover disabled:opacity-60">Cancelar</button>
          <button type="button" onClick={onConfirmar} disabled={excluindo} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60">
            {excluindo && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
            {excluindo ? "Excluindo..." : "Excluir ambiente"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function Ambientes() {
  const { token } = useAuth();
  const [ambientes, setAmbientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [formularioAberto, setFormularioAberto] = useState(false);
  const [ambienteEditando, setAmbienteEditando] = useState(null);
  const [erroFormulario, setErroFormulario] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [ambienteExcluindo, setAmbienteExcluindo] = useState(null);
  const [erroExclusao, setErroExclusao] = useState("");
  const [operacaoEmAndamento, setOperacaoEmAndamento] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      setCarregando(true);
      setErro("");
      try {
        const ambientesResposta = await ambienteService.listarAmbientesPreConfigurados(token);
        if (!Array.isArray(ambientesResposta?.ambientes)) {
          throw new Error("A API retornou dados inválidos para os ambientes prontos.");
        }
        if (ativo) {
          setAmbientes(ambientesResposta.ambientes);
        }
      } catch (falha) {
        if (ativo) setErro(falha.message || "Não foi possível carregar os ambientes prontos.");
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDados();
    return () => { ativo = false; };
  }, [token, versao]);

  function abrirCriacao() {
    setAmbienteEditando(null);
    setErroFormulario("");
    setErro("");
    setSucesso("");
    setFormularioAberto(true);
  }

  async function abrirEdicao(ambiente) {
    setOperacaoEmAndamento(ambiente.idAmbienteSonoro);
    setErro("");
    setSucesso("");
    setErroFormulario("");
    try {
      const resposta = await ambienteService.obterAmbientePreConfigurado(token, ambiente.idAmbienteSonoro);
      const dados = resposta?.ambiente;
      if (!dados) throw new Error("Não foi possível carregar os dados do ambiente.");
      setAmbienteEditando(dados);
      setFormularioAberto(true);
    } catch (falha) {
      setErro(falha.message || "Não foi possível abrir o ambiente para edição.");
    } finally {
      setOperacaoEmAndamento("");
    }
  }

  function fecharFormulario() {
    if (salvando) return;
    setFormularioAberto(false);
    setAmbienteEditando(null);
    setErroFormulario("");
  }

  async function salvarAmbiente(formulario, arquivoImagem) {
    setSalvando(true);
    setErroFormulario("");
    setErro("");
    setSucesso("");

    if (arquivoImagem) {
      const tiposPermitidos = new Set(["image/jpeg", "image/png", "image/webp"]);
      if (!tiposPermitidos.has(arquivoImagem.type)) {
        setErroFormulario("A imagem deve estar no formato JPEG, PNG ou WebP.");
        setSalvando(false);
        return false;
      }
      if (arquivoImagem.size > 5 * 1024 * 1024) {
        setErroFormulario("A imagem não pode exceder 5 MB.");
        setSalvando(false);
        return false;
      }
    }

    if (formulario.audios.length === 0) {
      setErroFormulario("A composição deve conter pelo menos um áudio.");
      setSalvando(false);
      return false;
    }
    if (new Set(formulario.audios.map((item) => item.idAudio)).size !== formulario.audios.length) {
      setErroFormulario("Não é permitido adicionar o mesmo áudio duas vezes.");
      setSalvando(false);
      return false;
    }
    if (formulario.audios.some((item) => !Number.isInteger(item.volume) || item.volume < 0 || item.volume > 100)) {
      setErroFormulario("Os volumes devem ser números inteiros entre 0 e 100.");
      setSalvando(false);
      return false;
    }

    const candidato = {
      nome: formulario.nome,
      audios: formulario.audios,
    };
    if (
      ambienteDuplicado(
        candidato,
        ambientes,
        ambienteEditando?.idAmbienteSonoro,
      )
    ) {
      setErroFormulario(
        "Já existe um ambiente pronto com este nome e esta composição de áudios e volumes.",
      );
      setSalvando(false);
      return false;
    }

    const dados = { ...formulario };
    delete dados.removerImagem;
    dados.audios = formulario.audios.map((item) => ({ idAudio: item.idAudio, volume: item.volume }));
    if (formulario.removerImagem) dados.imagem = null;

    try {
      if (ambienteEditando) {
        delete dados.publicado;
        if (arquivoImagem) {
          await ambienteService.atualizarAmbientePreConfiguradoComImagem(
            token,
            ambienteEditando.idAmbienteSonoro,
            dados,
            arquivoImagem,
          );
        } else {
          await ambienteService.atualizarAmbientePreConfigurado(
            token,
            ambienteEditando.idAmbienteSonoro,
            dados,
          );
        }
        setSucesso("Ambiente pronto atualizado com sucesso.");
      } else {
        if (arquivoImagem) {
          await ambienteService.criarAmbientePreConfiguradoComImagem(
            token,
            dados,
            arquivoImagem,
          );
        } else {
          await ambienteService.criarAmbientePreConfigurado(token, dados);
        }
        setSucesso("Ambiente pronto cadastrado com sucesso.");
      }
      fecharFormulario();
      setVersao((atual) => atual + 1);
    } catch (falha) {
      const mensagem = falha.codigo === "AMBIENTE_PRE_CONFIGURADO_DUPLICADO"
        ? "Já existe um ambiente pronto com este nome e esta composição de áudios e volumes."
        : falha.message || "Não foi possível salvar o ambiente pronto.";
      setErroFormulario(
        mensagem,
      );
      throw new Error(mensagem, { cause: falha });
    } finally {
      setSalvando(false);
    }
  }

  async function alterarPublicacao(ambiente) {
    const novoEstado = !ambiente.publicado;
    if (
      novoEstado &&
      ambienteDuplicado(
        ambiente,
        ambientes,
        ambiente.idAmbienteSonoro,
      )
    ) {
      setErro(
        "Não é possível publicar este ambiente: já existe outro ambiente pronto com este nome e esta composição de áudios e volumes.",
      );
      return;
    }
    setOperacaoEmAndamento(ambiente.idAmbienteSonoro);
    setErro("");
    setSucesso("");
    try {
      const resposta = await ambienteService.alterarPublicacaoAmbientePreConfigurado(
        token,
        ambiente.idAmbienteSonoro,
        novoEstado,
      );
      setAmbientes((atuais) =>
        atuais.map((item) =>
          item.idAmbienteSonoro === ambiente.idAmbienteSonoro
            ? resposta?.ambiente || { ...item, publicado: novoEstado }
            : item,
        ),
      );
      setSucesso(novoEstado ? "Ambiente publicado com sucesso." : "Ambiente despublicado com sucesso.");
    } catch (falha) {
      setErro(
        falha.codigo === "AMBIENTE_PRE_CONFIGURADO_DUPLICADO"
          ? "Não é possível publicar este ambiente: já existe outro ambiente pronto com este nome e esta composição de áudios e volumes."
          : falha.message || "Não foi possível alterar a publicação do ambiente.",
      );
    } finally {
      setOperacaoEmAndamento("");
    }
  }

  function abrirExclusao(ambiente) {
    setAmbienteExcluindo(ambiente);
    setErroExclusao("");
    setErro("");
    setSucesso("");
  }

  async function confirmarExclusao() {
    if (!ambienteExcluindo) return;
    setOperacaoEmAndamento(ambienteExcluindo.idAmbienteSonoro);
    setErroExclusao("");
    try {
      await ambienteService.excluirAmbientePreConfigurado(token, ambienteExcluindo.idAmbienteSonoro);
      setAmbientes((atuais) =>
        atuais.filter((item) => item.idAmbienteSonoro !== ambienteExcluindo.idAmbienteSonoro),
      );
      setAmbienteExcluindo(null);
      setSucesso("Ambiente pronto excluído com sucesso.");
    } catch (falha) {
      setErroExclusao(falha.message || "Não foi possível excluir o ambiente pronto.");
    } finally {
      setOperacaoEmAndamento("");
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <section className="rounded-2xl border border-line-subtle bg-surface p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Sparkles size={23} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">Gerenciamento de ambientes prontos</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-2">
                Cadastre composições, configure volumes individuais e publique os ambientes disponíveis.
              </p>
            </div>
          </div>
          <button type="button" onClick={abrirCriacao} disabled={carregando} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[image:linear-gradient(100deg,#7656a8,#6474c8)] px-5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-[image:linear-gradient(100deg,#684a98,#5667b8)] hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
            <Plus size={17} aria-hidden="true" />
            Novo ambiente
          </button>
        </div>
      </section>

      {erro && <Alerta tipo="erro" mensagem={erro} onFechar={() => setErro("")} />}
      {sucesso && <Alerta tipo="sucesso" mensagem={sucesso} onFechar={() => setSucesso("")} />}

      <section className="overflow-hidden rounded-2xl border border-line-subtle bg-surface">
        <header className="flex items-center justify-between gap-3 border-b border-line-subtle px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Sparkles size={18} className="text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-fg">Ambientes prontos cadastrados</h3>
          </div>
          {!carregando && (
            <span className="text-xs text-fg-3">
              {ambientes.length} {ambientes.length === 1 ? "ambiente" : "ambientes"}
            </span>
          )}
        </header>

        {carregando ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-8" role="status">
            <LoaderCircle size={25} className="animate-spin text-accent" aria-hidden="true" />
            <p className="text-sm text-fg-3">Carregando ambientes...</p>
          </div>
        ) : erro ? (
          <div className="flex min-h-48 flex-col items-center justify-center p-8 text-center">
            <p className="text-sm text-fg-2">Não foi possível carregar esta lista.</p>
            <button type="button" onClick={() => setVersao((atual) => atual + 1)} className="mt-3 text-sm font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              Tentar novamente
            </button>
          </div>
        ) : ambientes.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bg-2 text-icon-muted">
              <Sparkles size={22} aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm font-medium text-fg">Nenhum ambiente pronto cadastrado</p>
            <p className="mt-1 max-w-sm text-sm text-fg-3">Cadastre o primeiro ambiente para disponibilizá-lo na curadoria.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {ambientes.map((ambiente) => {
              const operando = operacaoEmAndamento === ambiente.idAmbienteSonoro;
              return (
                <li key={ambiente.idAmbienteSonoro} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-fg">{ambiente.nome}</p>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${ambiente.publicado ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : "bg-bg-2 text-fg-3"}`}>
                        {ambiente.publicado ? "Publicado" : "Rascunho"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-fg-3">
                      {ambiente.categoria || "Sem categoria"}
                      {ambiente.categoria ? ` · ${ambiente.categoria}` : ""}
                      {" · "}
                      {ambiente.audios?.length || 0} {(ambiente.audios?.length || 0) === 1 ? "áudio" : "áudios"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <button type="button" onClick={() => abrirEdicao(ambiente)} disabled={Boolean(operacaoEmAndamento)} aria-label={`Editar ambiente ${ambiente.nome}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line-subtle px-3 text-xs font-medium text-fg-2 hover:bg-surface-hover disabled:opacity-50">
                      {operando ? <LoaderCircle size={14} className="animate-spin" aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
                      Editar
                    </button>
                    <button type="button" onClick={() => alterarPublicacao(ambiente)} disabled={Boolean(operacaoEmAndamento)} aria-label={`${ambiente.publicado ? "Despublicar" : "Publicar"} ambiente ${ambiente.nome}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line-subtle px-3 text-xs font-medium text-fg-2 hover:bg-surface-hover disabled:opacity-50">
                      {ambiente.publicado ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                      {ambiente.publicado ? "Despublicar" : "Publicar"}
                    </button>
                    <button type="button" onClick={() => abrirExclusao(ambiente)} disabled={Boolean(operacaoEmAndamento)} aria-label={`Excluir ambiente ${ambiente.nome}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-950/30 disabled:opacity-50">
                      <Trash2 size={14} aria-hidden="true" />
                      Excluir
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {formularioAberto && (
        <ModalAmbienteComposer
          key={ambienteEditando?.idAmbienteSonoro || "novo-preconfigurado"}
          token={token}
          contexto="admin"
          ambienteParaEditar={ambienteEditando}
          erroExterno={erroFormulario}
          salvandoExterno={salvando}
          onSalvarAdmin={salvarAmbiente}
          onFechar={fecharFormulario}
        />
      )}

      {ambienteExcluindo && (
        <ModalExclusaoAmbiente
          ambiente={ambienteExcluindo}
          erro={erroExclusao}
          excluindo={operacaoEmAndamento === ambienteExcluindo.idAmbienteSonoro}
          onFechar={() => {
            if (operacaoEmAndamento) return;
            setAmbienteExcluindo(null);
            setErroExclusao("");
          }}
          onConfirmar={confirmarExclusao}
        />
      )}
    </div>
  );
}
