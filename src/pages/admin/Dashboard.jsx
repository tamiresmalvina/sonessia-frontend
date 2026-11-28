import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/useAuth.js";
import { dashboardService } from "../../services/dashboard.service.js";
import { DashboardActivityChart } from "../../components/admin/DashboardActivityChart.jsx";
import {
  BarChart3,
  Music,
  Sparkles,
  Users,
  Activity,
  Layers,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { usuario, token } = useAuth();
  const [dias, setDias] = useState(30);
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizadoEm, setAtualizadoEm] = useState(null);
  const requisicaoAtiva = useRef(null);
  const sequenciaRequisicao = useRef(0);
  const primeiroNome = usuario?.nome?.split(" ")?.[0] || "Administrador";

  const carregar = useCallback(async () => {
    if (!token) return;
    if (requisicaoAtiva.current?.dias === dias) return requisicaoAtiva.current.promise;
    const sequencia = ++sequenciaRequisicao.current;
    const promise = dashboardService.obterVisaoGeral(token, dias);
    const consulta = { dias, promise };
    requisicaoAtiva.current = consulta;
    try {
      const resposta = await promise;
      if (!resposta?.metricas || !Array.isArray(resposta.atividade)) throw new Error("A API retornou dados inválidos para a visão geral.");
      if (sequencia !== sequenciaRequisicao.current) return;
      setDados(resposta);
      setErro("");
      setAtualizadoEm(new Date());
    } catch (falha) {
      if (sequencia !== sequenciaRequisicao.current) return;
      setErro(falha.message || "Não foi possível atualizar os indicadores.");
    } finally {
      if (requisicaoAtiva.current === consulta) requisicaoAtiva.current = null;
      if (sequencia === sequenciaRequisicao.current) setCarregando(false);
    }
  }, [token, dias]);

  useEffect(() => {
    void Promise.resolve().then(carregar);
    const aoRetornar = () => {
      if (document.visibilityState === "visible") void carregar();
    };
    const intervalo = window.setInterval(() => void carregar(), 5 * 60 * 1000);
    window.addEventListener("focus", aoRetornar);
    document.addEventListener("visibilitychange", aoRetornar);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener("focus", aoRetornar);
      document.removeEventListener("visibilitychange", aoRetornar);
    };
  }, [carregar]);

  const numero = (valor) => Number(valor).toLocaleString("pt-BR");
  const indicadores = [
    { titulo: "Catálogo de Áudios", valor: dados?.metricas.audios, descricao: "Áudios cadastrados no catálogo", Icone: Music },
    { titulo: "Ambientes Prontos", valor: dados?.metricas.ambientes, descricao: "Ambientes pré-configurados cadastrados", Icone: Sparkles },
    { titulo: "Usuários", valor: dados?.metricas.usuarios, descricao: "Contas comuns ativas", Icone: Users },
    { titulo: `Reproduções · ${dias} dias`, valor: dados?.metricas.reproducoes, descricao: "Registros de última reprodução no período", Icone: Activity },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Banner de Boas-vindas */}
      <section
        aria-label="Boas-vindas"
        className="relative overflow-hidden rounded-2xl border border-line-subtle bg-surface p-6 sm:p-8"
      >
        {/* Glow decorativo sutil da marca */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-10 blur-3xl"
          style={{
            background: "radial-gradient(circle, #7656A8 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-line-subtle bg-bg px-3 py-1 text-xs font-medium text-accent">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            Área de Administração
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Olá, {primeiroNome}. Bem-vindo ao painel Sonessia.
          </h2>

          <p className="mt-2 text-sm sm:text-base leading-relaxed text-fg-2">
            Esta é a área administrativa central do Sonessia. A partir daqui você terá o controle
            estratégico de catálogo de sons, ambientes acústicos, categorias sonoras e configurações gerais.
          </p>
        </div>
      </section>

      {/* Grade de Espaço Reservado para Indicadores Principais */}
      <section aria-label="Métricas e Indicadores">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-accent" />
            <h3 className="text-base font-semibold text-fg">
              Indicadores do Sistema
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs text-fg-3">
            {atualizadoEm && <span>Atualizado às {atualizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
            <button type="button" onClick={() => { setCarregando(true); void carregar(); }} disabled={carregando} className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-accent hover:bg-accent-soft disabled:opacity-50" aria-label="Atualizar indicadores">
              <RefreshCw size={13} className={carregando ? "animate-spin" : ""} /> Atualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {indicadores.map(({ titulo, valor, descricao, Icone }) => (
            <article key={titulo} className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface p-5 transition-shadow hover:shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{titulo}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent"><Icone size={18} /></div>
              </div>
              <div className="mt-4">
                {carregando && !dados ? <div className="h-8 w-24 animate-pulse rounded-md bg-line-subtle/50" /> : <p className={`text-2xl font-bold tabular-nums ${erro && !dados ? "text-fg-3" : "text-fg"}`}>{dados ? numero(valor) : "—"}</p>}
                <p className="mt-2 text-xs text-fg-3">{descricao}</p>
              </div>
            </article>
          ))}
        </div>
        {erro && <p role="alert" className="mt-3 text-sm text-red-600">{erro}</p>}
      </section>

      {/* Seção de Gráficos e Atividades (Layout Estrutural) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Gráfico Principal de Atividade Acústica */}
        <section
          aria-label="Atividade Acústica"
          className="flex flex-col justify-between rounded-2xl border border-line-subtle bg-surface p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between border-b border-line-subtle pb-4">
            <div>
              <h3 className="text-base font-semibold text-fg">
                Atividade Sonora e Engajamento
              </h3>
              <p className="text-xs text-fg-3">
                Registros diários de última reprodução de ambientes
              </p>
            </div>
            <label className="sr-only" htmlFor="dashboard-periodo">Período do gráfico</label>
            <select id="dashboard-periodo" value={dias} onChange={(evento) => { setDados(null); setCarregando(true); setDias(Number(evento.target.value)); }} className="rounded-md border border-line-subtle bg-bg px-2 py-1 text-xs font-medium text-fg-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              <option value={7}>Últimos 7 dias</option>
              <option value={30}>Últimos 30 dias</option>
              <option value={90}>Últimos 90 dias</option>
            </select>
          </div>

          {carregando && !dados ? (
            <div className="my-8 flex min-h-[260px] animate-pulse items-center justify-center rounded-xl border border-line-subtle bg-bg/50 text-sm text-fg-3">Carregando atividade...</div>
          ) : erro && !dados ? (
            <div role="alert" className="my-8 flex min-h-[260px] items-center justify-center rounded-xl border border-line-subtle bg-bg/50 p-6 text-center text-sm text-red-600">Não foi possível carregar o gráfico. Tente atualizar os indicadores.</div>
          ) : (
            <DashboardActivityChart atividade={dados?.atividade || []} periodo={dados?.periodo} />
          )}

          <div className="flex items-center justify-between pt-2 text-xs text-fg-3">
            <span>Histórico disponível por até 90 dias</span>
            <span>Datas agrupadas em UTC</span>
          </div>
        </section>

        {/* Painel Lateral: Atalhos e Módulos em Desenvolvimento */}
        <section
          aria-label="Módulos Administrativos"
          className="flex flex-col justify-between rounded-2xl border border-line-subtle bg-surface p-6"
        >
          <div>
            <div className="flex items-center justify-between border-b border-line-subtle pb-4">
              <h3 className="text-base font-semibold text-fg">
                Módulos de Gestão
              </h3>
              <Layers size={18} className="text-accent" />
            </div>

            <div className="mt-4 space-y-3">
              <Link to="/admin/audios" className="block cursor-pointer rounded-xl border border-line-subtle bg-bg p-3.5 transition-colors hover:border-accent/40 hover:bg-accent-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg">Gerenciar Sons</span>
                </div>
                <p className="mt-1 text-xs text-fg-3">
                  Upload, categorização e controle de faixas de ruídos e instrumentos.
                </p>
              </Link>

              <Link to="/admin/ambientes" className="block cursor-pointer rounded-xl border border-line-subtle bg-bg p-3.5 transition-colors hover:border-accent/40 hover:bg-accent-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg">Curadoria de Ambientes</span>
                </div>
                <p className="mt-1 text-xs text-fg-3">
                  Montagem de composições pré-definidas para foco, sono e meditação.
                </p>
              </Link>

              <Link to="/admin/categorias" className="block cursor-pointer rounded-xl border border-line-subtle bg-bg p-3.5 transition-colors hover:border-accent/40 hover:bg-accent-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg">Taxonomia e Tags</span>
                </div>
                <p className="mt-1 text-xs text-fg-3">
                  Organização de categorias sonoras por frequência e estilo.
                </p>
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-line-subtle pt-4">
            <Link
              to="/"
              className="flex items-center justify-between text-xs font-semibold text-accent transition-colors hover:text-accent-hover"
            >
              <span>Acessar plataforma pública</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
