import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";

const LARGURA = 800;
const ALTURA = 280;
const MARGEM = { topo: 18, direita: 18, baixo: 42, esquerda: 48 };

function formatarData(data, opcoes = { day: "2-digit", month: "short" }) {
  return new Intl.DateTimeFormat("pt-BR", { ...opcoes, timeZone: "UTC" }).format(
    new Date(`${data}T12:00:00Z`),
  );
}

export function DashboardActivityChart({ atividade, periodo }) {
  const [selecionado, setSelecionado] = useState(null);
  const grafico = useMemo(() => {
    if (!periodo?.inicio || !periodo?.fim || !atividade?.length) return null;
    const inicio = new Date(periodo.inicio).getTime();
    const fim = new Date(periodo.fim).getTime();
    const maior = Math.max(...atividade.map((item) => item.total), 1);
    const teto = Math.ceil(maior / 5) * 5 || 1;
    const larguraUtil = LARGURA - MARGEM.esquerda - MARGEM.direita;
    const alturaUtil = ALTURA - MARGEM.topo - MARGEM.baixo;
    const barras = atividade.map((item) => {
      const instante = new Date(`${item.data}T12:00:00Z`).getTime();
      const x = MARGEM.esquerda + ((instante - inicio) / (fim - inicio)) * larguraUtil;
      const altura = (item.total / teto) * alturaUtil;
      return {
        ...item,
        x,
        y: MARGEM.topo + alturaUtil - altura,
        altura,
        largura: Math.max(3, Math.min(16, larguraUtil / (periodo.dias * 1.5))),
      };
    });
    const ticks = [0, 0.5, 1].map((fracao) => ({
      y: MARGEM.topo + alturaUtil * (1 - fracao),
      valor: Math.round(teto * fracao),
    }));
    const datasTicks = Array.from({ length: 5 }, (_, indice) => {
      const instante = inicio + ((fim - inicio) * indice) / 4;
      return {
        x: MARGEM.esquerda + (larguraUtil * indice) / 4,
        data: new Date(instante).toISOString().slice(0, 10),
      };
    });
    return { barras, ticks, datasTicks, alturaUtil, larguraUtil };
  }, [atividade, periodo]);

  if (!atividade?.length) {
    return (
      <div className="my-8 flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-line-strong/40 bg-bg/50 p-8 text-center">
        <BarChart3 size={34} className="mb-3 text-icon-muted" aria-hidden="true" />
        <p className="text-sm font-medium text-fg-2">Sem registros de reprodução neste período</p>
        <p className="mt-1 max-w-sm text-xs text-fg-3">Quando houver atividade registrada, ela aparecerá neste gráfico.</p>
      </div>
    );
  }

  return (
    <div className="relative my-6 min-h-[260px] rounded-xl border border-line-subtle bg-bg/50 p-3 sm:p-5">
      {selecionado && (
        <div role="status" className="absolute right-4 top-3 z-10 rounded-lg border border-line-subtle bg-surface px-3 py-2 text-xs shadow-sm">
          <span className="font-medium text-fg">{formatarData(selecionado.data, { day: "numeric", month: "long", year: "numeric" })}</span>
          <span className="ml-2 text-fg-2">{selecionado.total} {selecionado.total === 1 ? "registro" : "registros"}</span>
        </div>
      )}
      <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="h-[260px] w-full overflow-visible" role="img" aria-label={`Registros de última reprodução nos últimos ${periodo.dias} dias`}>
        {grafico.ticks.map((tick) => (
          <g key={tick.valor}>
            <line x1={MARGEM.esquerda} x2={LARGURA - MARGEM.direita} y1={tick.y} y2={tick.y} className="stroke-line-subtle" strokeDasharray="4 5" />
            <text x={MARGEM.esquerda - 10} y={tick.y + 4} textAnchor="end" className="fill-fg-3" fontSize="11">{tick.valor}</text>
          </g>
        ))}
        <line x1={MARGEM.esquerda} x2={LARGURA - MARGEM.direita} y1={ALTURA - MARGEM.baixo} y2={ALTURA - MARGEM.baixo} className="stroke-line-strong/50" />
        {grafico.barras.map((barra) => (
          <rect
            key={barra.data}
            x={barra.x - barra.largura / 2}
            y={barra.y}
            width={barra.largura}
            height={Math.max(barra.altura, 2)}
            rx="4"
            className="fill-accent transition-opacity hover:opacity-75 focus-visible:opacity-75"
            tabIndex="0"
            role="button"
            aria-label={`${formatarData(barra.data, { day: "numeric", month: "long", year: "numeric" })}: ${barra.total} registros`}
            onMouseEnter={() => setSelecionado(barra)}
            onMouseLeave={() => setSelecionado(null)}
            onFocus={() => setSelecionado(barra)}
            onBlur={() => setSelecionado(null)}
            onClick={() => setSelecionado((atual) => atual?.data === barra.data ? null : barra)}
          />
        ))}
        {grafico.datasTicks.map((tick, indice) => (
          <text key={`${tick.data}-${indice}`} x={tick.x} y={ALTURA - 12} textAnchor={indice === 0 ? "start" : indice === 4 ? "end" : "middle"} className="fill-fg-3" fontSize="11">{formatarData(tick.data)}</text>
        ))}
      </svg>
      <div className="mt-1 flex items-center justify-center gap-2 text-xs text-fg-2">
        <span className="h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden="true" />
        Registros de última reprodução
      </div>
    </div>
  );
}
