import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Link } from "react-router-dom";

const abas = [
  { id: "sons", nome: "Experimentar sons" },
  { id: "ambientes", nome: "Ambientes prontos" },
];

export default function Header({
  pagina,
  onMudarPagina,
  temaEscuro,
  onAlternarTema,
}) {
  const [menuAberto, setMenuAberto] = useState(false);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    function fecharAoClicarFora(evento) {
      if (headerRef.current && !headerRef.current.contains(evento.target)) {
        setMenuAberto(false);
      }
    }
    function fecharComEscape(evento) {
      if (evento.key === "Escape" && menuAberto) {
        setMenuAberto(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [menuAberto]);

  function escolherPagina(id) {
    onMudarPagina(id);
    setMenuAberto(false);
  }

  function renderizarNavegacao(mobile = false) {
    return (
      <nav
        aria-label={mobile ? "Navegação principal para dispositivos móveis" : "Navegação principal"}
        className={mobile ? "grid gap-1 md:hidden" : "hidden h-full items-stretch gap-8 md:flex"}
      >
        {abas.map((aba) => {
          const selecionada = pagina === aba.id;
          return (
            <button
              key={aba.id}
              type="button"
              aria-current={selecionada ? "page" : undefined}
              onClick={() => escolherPagina(aba.id)}
              className={`${mobile ? "min-h-11 rounded-lg px-3 text-left" : "relative flex items-center whitespace-nowrap"} cursor-pointer text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                selecionada
                  ? `font-medium text-fg ${mobile ? "bg-accent-soft" : "after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[image:linear-gradient(90deg,var(--accent),var(--indigo))] after:content-['']"}`
                  : "text-fg-2 hover:bg-surface-hover hover:text-fg"
              }`}
            >
              {aba.nome}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-line-subtle bg-bg">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-1 px-4 sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-0 md:px-10">
        <a
          href="#inicio"
          onClick={(evento) => {
            evento.preventDefault();
            escolherPagina("sons");
          }}
          className="flex min-w-0 cursor-pointer items-center gap-2 rounded-sm text-[15px] font-semibold tracking-[-0.02em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          aria-label="Sonessia - página inicial"
        >
          <span aria-hidden="true" className="flex h-5 shrink-0 items-center gap-[2.5px]">
            {[0.4, 0.8, 1, 0.65, 0.3].map((altura, indice) => (
              <span key={indice} className="w-[3px] rounded-full bg-[image:var(--audio)]" style={{ height: `${altura * 100}%` }} />
            ))}
          </span>
          Sonessia
        </a>

        {renderizarNavegacao()}

        <div className="flex shrink-0 items-center justify-end gap-1 md:gap-2">
          <Link to="/login" className="hidden h-10 cursor-pointer items-center rounded-md px-3 text-sm text-fg-2 transition-colors hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus md:inline-flex">
            Entrar
          </Link>
          <Link to="/cadastro" className="hidden h-10 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[image:linear-gradient(100deg,#7656a8,#6474c8)] px-3 text-sm font-medium text-white transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus md:inline-flex">
            Criar conta
          </Link>
          <button type="button" onClick={onAlternarTema} aria-label={temaEscuro ? "Ativar modo claro" : "Ativar modo escuro"} aria-pressed={temaEscuro} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-icon-2 transition-colors hover:bg-surface-hover hover:text-fg active:bg-surface-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
            {temaEscuro ? <Sun size={18} strokeWidth={1.6} aria-hidden="true" /> : <Moon size={18} strokeWidth={1.6} aria-hidden="true" />}
          </button>
          <button ref={menuButtonRef} type="button" onClick={() => setMenuAberto((atual) => !atual)} aria-label={menuAberto ? "Fechar menu" : "Abrir menu"} aria-expanded={menuAberto} aria-controls="menu-mobile" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-icon-2 transition-colors hover:bg-surface-hover hover:text-fg active:bg-surface-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus md:hidden">
            {menuAberto ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuAberto && (
        <div id="menu-mobile" className="absolute inset-x-0 top-full border-b border-line-subtle bg-bg px-4 pb-4 pt-2 shadow-lg md:hidden">
          {renderizarNavegacao(true)}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line-subtle pt-3">
            <Link to="/login" onClick={() => setMenuAberto(false)} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line-subtle text-sm font-medium text-fg transition-colors hover:bg-surface-hover active:bg-surface-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Entrar</Link>
            <Link to="/cadastro" onClick={() => setMenuAberto(false)} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[image:linear-gradient(100deg,#7656a8,#6474c8)] text-sm font-medium text-white transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Criar conta</Link>
          </div>
        </div>
      )}
    </header>
  );
}
