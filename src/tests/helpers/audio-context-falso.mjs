export function criarAmbienteAudioFalso({ duracao = 10 } = {}) {
  const fontes = [];
  const ganhos = [];
  const agendamentos = new Map();
  let proximoId = 0;

  function parametro() {
    return {
      value: 1,
      eventos: [],
      setValueAtTime(valor, tempo) { this.eventos.push({ tipo: "set", valor, tempo }); },
      linearRampToValueAtTime(valor, tempo) { this.eventos.push({ tipo: "ramp", valor, tempo }); },
      setTargetAtTime(valor, tempo, constante) {
        this.eventos.push({ tipo: "target", valor, tempo, constante });
      },
    };
  }

  const contexto = {
    currentTime: 0,
    destination: {},
    estado: "suspended",
    createGain() {
      const ganho = { gain: parametro(), conectar: null, connect(destino) { this.conectar = destino; }, disconnect() {} };
      ganhos.push(ganho);
      return ganho;
    },
    createBufferSource() {
      const fonte = {
        buffer: null,
        onended: null,
        inicio: null,
        parada: null,
        connect(destino) { this.destino = destino; },
        start(tempo) { this.inicio = tempo; },
        stop(tempo) { this.parada = tempo ?? this.parada; },
        disconnect() {},
      };
      fontes.push(fonte);
      return fonte;
    },
    async decodeAudioData() { return { duration: duracao }; },
    async resume() { this.estado = "running"; },
    async suspend() { this.estado = "suspended"; },
    async close() { this.estado = "closed"; },
  };

  return {
    contexto,
    fontes,
    ganhos,
    opcoes: {
      criarContexto: () => contexto,
      buscarAudio: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }),
      agendarIntervalo(callback) { const id = ++proximoId; agendamentos.set(id, callback); return id; },
      cancelarIntervalo(id) { agendamentos.delete(id); },
      executarAgendamento() { for (const callback of agendamentos.values()) callback(); },
    },
  };
}
