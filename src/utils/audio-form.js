export function criarFormularioEdicaoAudio(audio) {
  const licencaLegada = audio.licenca === "CC0" ? "CC0 1.0" : (audio.licenca || "");
  const licencasPadronizadas = new Set([
    "CC0 1.0",
    "CC BY 4.0",
    "CC BY-SA 4.0",
    "CC BY-NC 4.0",
    "CC BY-NC-SA 4.0",
    "CC BY-ND 4.0",
    "CC BY-NC-ND 4.0",
    "Licença comercial / própria",
  ]);
  return {
    titulo: audio.titulo || "",
    categoria: audio.categoria || "",
    fonte: audio.fonte || "",
    licenca: licencasPadronizadas.has(licencaLegada) ? licencaLegada : (licencaLegada ? "__outra__" : ""),
    licencaPersonalizada: licencaLegada && !licencasPadronizadas.has(licencaLegada) ? licencaLegada : "",
    autor: audio.autor || "",
    creditos: audio.creditos || "",
    descricao: audio.descricao || "",
    icone: audio.icone || "",
    arquivo: null,
  };
}

export function validarFonteAudio(valor) {
  if (!valor.trim()) return true;
  try {
    const url = new URL(valor.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function fonteLegadaPreservada(fonteOriginal, fonteAtual) {
  const original = (fonteOriginal || "").trim();
  const atual = (fonteAtual || "").trim();
  return Boolean(original && original === atual && !validarFonteAudio(atual));
}
