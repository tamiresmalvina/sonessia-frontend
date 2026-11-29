const DESCRICOES_LICENCA = {
  "CC0 1.0": "Domínio público",
  "CC BY 4.0": "Atribuição",
  "CC BY-SA 4.0": "Atribuição + Compartilhamento pela mesma licença",
  "CC BY-NC 4.0": "Atribuição + Uso não comercial",
  "CC BY-NC-SA 4.0": "Atribuição + Uso não comercial + Compartilhamento pela mesma licença",
  "CC BY-ND 4.0": "Atribuição + Sem adaptações",
  "CC BY-NC-ND 4.0": "Atribuição + Uso não comercial + Sem adaptações",
};

function textoPresente(valor) {
  return typeof valor === "string" && valor.trim() ? valor.trim() : "";
}

export function urlFonteAudio(valor) {
  const texto = textoPresente(valor);
  if (!texto) return "";
  try {
    const url = new URL(texto);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

export function obterDadosDetalhesAudio(audio = {}) {
  const licenca = textoPresente(audio.licenca);
  return {
    titulo: textoPresente(audio.titulo) || "Áudio",
    categoria: textoPresente(audio.categoria),
    descricao: textoPresente(audio.descricao),
    autor: textoPresente(audio.autor),
    licenca,
    descricaoLicenca: DESCRICOES_LICENCA[licenca] || "",
    fonte: urlFonteAudio(audio.fonte),
    creditos: textoPresente(audio.creditos),
    icone: textoPresente(audio.icone),
  };
}
