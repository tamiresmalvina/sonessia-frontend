import AudioInfo from "./AudioInfo.jsx";

/** Ícone de equalizador de barras para representar o som */
function IconeEq({ ativo }) {
  return (
    <svg
      width="28"
      height="20"
      viewBox="0 0 28 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="1" y="8" width="3" height="12" rx="1.5"
        fill="currentColor"
        opacity={ativo ? '1' : '0.35'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
      <rect x="6" y="4" width="3" height="16" rx="1.5"
        fill="currentColor"
        opacity={ativo ? '1' : '0.45'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0.2s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
      <rect x="11" y="1" width="3" height="19" rx="1.5"
        fill="currentColor"
        opacity={ativo ? '1' : '0.55'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0.1s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
      <rect x="16" y="5" width="3" height="15" rx="1.5"
        fill="currentColor"
        opacity={ativo ? '1' : '0.4'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0.3s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
      <rect x="21" y="9" width="3" height="11" rx="1.5"
        fill="currentColor"
        opacity={ativo ? '0.75' : '0.3'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0.15s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
      <rect x="26" y="12" width="2" height="8" rx="1"
        fill="currentColor"
        opacity={ativo ? '0.5' : '0.2'}
        style={ativo ? { animation: 'eq-pulse 1.4s ease-in-out 0.25s infinite' } : {}}
        className={ativo ? 'eq-bar' : ''}
      />
    </svg>
  );
}

/**
 * Controle individual de um som.
 *
 * @param {{
 *   audio: { id: string, titulo: string, descricao?: string, urlArquivo?: string },
 *   volume: number,
 *   aoMudarVolume: (idAudio: string, volume: number) => void,
 * }} props
 */
export function ControleSom({ audio, volume, aoMudarVolume }) {
  const ativo = volume > 0;

  return (
    <div className="flex flex-col items-center gap-2 min-w-0">
      {/* Ícone equalizador */}
      <div
        className="mb-1 transition-colors"
        style={{ color: ativo ? 'var(--color-accent)' : 'var(--color-icon-muted)' }}
      >
        <IconeEq ativo={ativo} />
      </div>

      {/* Nome + tooltip de informação */}
      <div className="flex items-center gap-1.5">
        <span
          className="text-xs font-medium truncate max-w-[100px]"
          style={{ color: ativo ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}
          title={audio.titulo}
        >
          {audio.titulo}
        </span>
        <AudioInfo audio={audio} />
      </div>

      {/* Slider de volume + porcentagem */}
      <div className="flex items-center gap-2 w-full">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={volume}
          onChange={(e) => aoMudarVolume(audio.id, Number(e.target.value))}
          aria-label={`Volume de ${audio.titulo}: ${volume}%`}
          className="slider-sonessia flex-1"
          style={{
            '--slider-fill': `${volume}%`,
            background: volume > 0
              ? `linear-gradient(to right, var(--color-accent) ${volume}%, var(--color-border) ${volume}%)`
              : 'var(--color-border)',
          }}
        />
        <span
          className="text-xs tabular-nums w-7 text-right flex-shrink-0"
          style={{ color: 'var(--color-text-tertiary)' }}
        >
          {volume}%
        </span>
      </div>
    </div>
  );
}
