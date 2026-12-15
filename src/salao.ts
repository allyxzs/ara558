// ARA 558 — Salões & Barbearias: núcleo de agenda, comissões e pacotes.
// Tudo local e determinístico: a data de referência vem no próprio JSON,
// então a mesma entrada sempre produz a mesma saída (sem relógio do sistema).

export type StatusAgendamento = "concluido" | "confirmado" | "cancelado" | "faltou";

export interface Profissional {
  id: string;
  nome: string;
  /** Percentual de comissão sobre o faturamento concluído (0–100). */
  comissaoPct: number;
}

export interface Agendamento {
  id: string;
  cliente: string;
  profissionalId: string;
  servico: string;
  /** Horário de início no dia, "HH:MM". */
  inicio: string;
  duracaoMin: number;
  preco: number;
  status: StatusAgendamento;
}

export interface Pacote {
  id: string;
  cliente: string;
  servico: string;
  /** Sessões contratadas. */
  total: number;
  /** Sessões já usadas. */
  usados: number;
  /** Validade "AAAA-MM-DD". */
  validade: string;
}

export interface Salao {
  nome?: string;
  /** Dia de referência "AAAA-MM-DD" (agenda do dia e vencimento dos pacotes). */
  dataReferencia: string;
  profissionais: Profissional[];
  agendamentos: Agendamento[];
  pacotes: Pacote[];
}

export interface AgendaProfissional {
  profissionalId: string;
  nome: string;
  comissaoPct: number;
  /** Agendamentos do dia (sem cancelados), ordenados por horário. */
  agenda: Array<Agendamento & { fim: string }>;
  atendimentos: number;
  concluidos: number;
  confirmados: number;
  faltas: number;
  cancelados: number;
  minutosOcupados: number;
  faturamento: number;
  comissao: number;
  ticketMedio: number;
}

export type StatusPacote = "ativo" | "vencendo" | "vencido" | "esgotado";

export interface PacoteResumo extends Pacote {
  restantes: number;
  diasParaVencer: number;
  status: StatusPacote;
}

export interface Conflito {
  profissionalId: string;
  nome: string;
  primeiroId: string;
  segundoId: string;
  detalhe: string;
}

export interface ResumoSalao {
  nome: string;
  dataReferencia: string;
  profissionais: AgendaProfissional[];
  pacotes: PacoteResumo[];
  conflitos: Conflito[];
  faturamentoDia: number;
  comissoesDia: number;
  /** Faturamento menos comissões (antes de outros custos do salão). */
  liquidoAposComissoes: number;
  atendimentosConcluidos: number;
  ticketMedio: number;
  pacotesVencendo: number;
  pacotesVencidosComSaldo: number;
}

const arred = (v: number): number => Math.round(v * 100) / 100;

/** Formata em reais de forma determinística (sem depender de ICU). */
export function brl(v: number): string {
  const sinal = v < 0 ? "-" : "";
  const [inteiro, centavos] = Math.abs(v).toFixed(2).split(".");
  const agrupado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sinal}R$ ${agrupado},${centavos}`;
}

export function horaParaMin(hora: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(hora);
  if (!m) throw new Error(`horário inválido: "${hora}" (esperado HH:MM)`);
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) throw new Error(`horário inválido: "${hora}"`);
  return h * 60 + min;
}

export function minParaHora(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Dias entre duas datas "AAAA-MM-DD" (b − a), em UTC para não ter fuso no meio. */
export function diasEntre(a: string, b: string): number {
  const pa = /^(\d{4})-(\d{2})-(\d{2})$/.exec(a);
  const pb = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b);
  if (!pa || !pb) throw new Error(`data inválida (esperado AAAA-MM-DD): "${!pa ? a : b}"`);
  const ta = Date.UTC(Number(pa[1]), Number(pa[2]) - 1, Number(pa[3]));
  const tb = Date.UTC(Number(pb[1]), Number(pb[2]) - 1, Number(pb[3]));
  return Math.round((tb - ta) / 86_400_000);
}

function validar(salao: Salao): void {
  if (!salao || typeof salao !== "object") throw new Error("JSON do salão inválido");
  diasEntre(salao.dataReferencia, salao.dataReferencia); // valida formato
  if (!Array.isArray(salao.profissionais) || salao.profissionais.length === 0)
    throw new Error("informe ao menos um profissional");
  if (!Array.isArray(salao.agendamentos)) throw new Error("agendamentos precisa ser uma lista");
  if (!Array.isArray(salao.pacotes)) throw new Error("pacotes precisa ser uma lista");
  const ids = new Set<string>();
  for (const p of salao.profissionais) {
    if (!p.id || !p.nome) throw new Error("profissional sem id ou nome");
    if (ids.has(p.id)) throw new Error(`profissional duplicado: ${p.id}`);
    ids.add(p.id);
    if (!(p.comissaoPct >= 0 && p.comissaoPct <= 100))
      throw new Error(`comissão de ${p.nome} fora de 0–100%: ${p.comissaoPct}`);
  }
  for (const a of salao.agendamentos) {
    if (!ids.has(a.profissionalId))
      throw new Error(`agendamento ${a.id}: profissional desconhecido "${a.profissionalId}"`);
    horaParaMin(a.inicio);
    if (!(a.duracaoMin > 0)) throw new Error(`agendamento ${a.id}: duração precisa ser positiva`);
    if (!(a.preco >= 0)) throw new Error(`agendamento ${a.id}: preço não pode ser negativo`);
    if (!["concluido", "confirmado", "cancelado", "faltou"].includes(a.status))
      throw new Error(`agendamento ${a.id}: status inválido "${a.status}"`);
  }
  for (const p of salao.pacotes) {
    diasEntre(salao.dataReferencia, p.validade);
    if (!(p.total > 0)) throw new Error(`pacote ${p.id}: total precisa ser positivo`);
    if (!(p.usados >= 0 && p.usados <= p.total))
      throw new Error(`pacote ${p.id}: usados (${p.usados}) fora de 0–${p.total}`);
  }
}

/** Janela (em dias) para um pacote contar como "vencendo". */
export const JANELA_VENCIMENTO_DIAS = 7;

export function resumirPacote(pacote: Pacote, dataReferencia: string): PacoteResumo {
  const restantes = pacote.total - pacote.usados;
  const diasParaVencer = diasEntre(dataReferencia, pacote.validade);
  const status: StatusPacote =
    restantes === 0
      ? "esgotado"
      : diasParaVencer < 0
        ? "vencido"
        : diasParaVencer <= JANELA_VENCIMENTO_DIAS
          ? "vencendo"
          : "ativo";
  return { ...pacote, restantes, diasParaVencer, status };
}

const ORDEM_PACOTE: Record<StatusPacote, number> = { vencido: 0, vencendo: 1, ativo: 2, esgotado: 3 };

export function analisar(salao: Salao): ResumoSalao {
  validar(salao);
  const conflitos: Conflito[] = [];

  const profissionais: AgendaProfissional[] = salao.profissionais.map((prof) => {
    const doDia = salao.agendamentos
      .filter((a) => a.profissionalId === prof.id)
      .sort((x, y) => horaParaMin(x.inicio) - horaParaMin(y.inicio) || x.id.localeCompare(y.id));
    const agenda = doDia
      .filter((a) => a.status !== "cancelado")
      .map((a) => ({ ...a, fim: minParaHora(horaParaMin(a.inicio) + a.duracaoMin) }));

    // Conflito: dois horários que se sobrepõem para o mesmo profissional
    // (cancelados e faltas não ocupam a cadeira).
    const ocupam = agenda.filter((a) => a.status === "concluido" || a.status === "confirmado");
    for (let i = 0; i < ocupam.length; i++) {
      for (let j = i + 1; j < ocupam.length; j++) {
        const a = ocupam[i];
        const b = ocupam[j];
        if (horaParaMin(a.inicio) < horaParaMin(b.fim) && horaParaMin(b.inicio) < horaParaMin(a.fim)) {
          conflitos.push({
            profissionalId: prof.id,
            nome: prof.nome,
            primeiroId: a.id,
            segundoId: b.id,
            detalhe: `${prof.nome}: ${a.cliente} (${a.inicio}–${a.fim}) sobrepõe ${b.cliente} (${b.inicio}–${b.fim})`,
          });
        }
      }
    }

    const concluidos = doDia.filter((a) => a.status === "concluido");
    const faturamento = arred(concluidos.reduce((s, a) => s + a.preco, 0));
    return {
      profissionalId: prof.id,
      nome: prof.nome,
      comissaoPct: prof.comissaoPct,
      agenda,
      atendimentos: agenda.length,
      concluidos: concluidos.length,
      confirmados: doDia.filter((a) => a.status === "confirmado").length,
      faltas: doDia.filter((a) => a.status === "faltou").length,
      cancelados: doDia.filter((a) => a.status === "cancelado").length,
      minutosOcupados: ocupam.reduce((s, a) => s + a.duracaoMin, 0),
      faturamento,
      comissao: arred((faturamento * prof.comissaoPct) / 100),
      ticketMedio: concluidos.length ? arred(faturamento / concluidos.length) : 0,
    };
  });

  const pacotes = salao.pacotes
    .map((p) => resumirPacote(p, salao.dataReferencia))
    .sort(
      (x, y) =>
        ORDEM_PACOTE[x.status] - ORDEM_PACOTE[y.status] ||
        x.diasParaVencer - y.diasParaVencer ||
        x.id.localeCompare(y.id),
    );

  const faturamentoDia = arred(profissionais.reduce((s, p) => s + p.faturamento, 0));
  const comissoesDia = arred(profissionais.reduce((s, p) => s + p.comissao, 0));
  const atendimentosConcluidos = profissionais.reduce((s, p) => s + p.concluidos, 0);

  return {
    nome: salao.nome ?? "Salão sem nome",
    dataReferencia: salao.dataReferencia,
    profissionais,
    pacotes,
    conflitos,
    faturamentoDia,
    comissoesDia,
    liquidoAposComissoes: arred(faturamentoDia - comissoesDia),
    atendimentosConcluidos,
    ticketMedio: atendimentosConcluidos ? arred(faturamentoDia / atendimentosConcluidos) : 0,
    pacotesVencendo: pacotes.filter((p) => p.status === "vencendo").length,
    pacotesVencidosComSaldo: pacotes.filter((p) => p.status === "vencido").length,
  };
}
