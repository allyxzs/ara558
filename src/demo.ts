// Demo determinística offline: salão fictício, dia de referência fixo.
import { analisar, brl, type Salao } from "./salao.ts";

export function salaoDemo(): Salao {
  return {
    nome: "Navalha & Brilho (fictício)",
    dataReferencia: "2026-12-15",
    profissionais: [
      { id: "rafa", nome: "Rafa", comissaoPct: 40 },
      { id: "bia", nome: "Bia", comissaoPct: 35 },
      { id: "leo", nome: "Léo", comissaoPct: 30 },
    ],
    agendamentos: [
      { id: "a1", cliente: "Carlos", profissionalId: "rafa", servico: "Corte clássico", inicio: "09:00", duracaoMin: 45, preco: 60, status: "concluido" },
      { id: "a2", cliente: "Pedro", profissionalId: "rafa", servico: "Barba na navalha", inicio: "10:00", duracaoMin: 40, preco: 45, status: "concluido" },
      { id: "a3", cliente: "João", profissionalId: "rafa", servico: "Corte + barba", inicio: "11:00", duracaoMin: 70, preco: 90, status: "concluido" },
      { id: "a4", cliente: "Miguel", profissionalId: "rafa", servico: "Corte degradê", inicio: "14:00", duracaoMin: 50, preco: 60, status: "confirmado" },
      { id: "a5", cliente: "Ana", profissionalId: "bia", servico: "Escova", inicio: "09:30", duracaoMin: 60, preco: 80, status: "concluido" },
      { id: "a6", cliente: "Maria", profissionalId: "bia", servico: "Coloração", inicio: "11:00", duracaoMin: 120, preco: 220, status: "concluido" },
      { id: "a7", cliente: "Sofia", profissionalId: "bia", servico: "Hidratação", inicio: "14:30", duracaoMin: 50, preco: 90, status: "concluido" },
      { id: "a8", cliente: "Laura", profissionalId: "bia", servico: "Corte feminino", inicio: "16:00", duracaoMin: 60, preco: 100, status: "cancelado" },
      { id: "a9", cliente: "Tiago", profissionalId: "leo", servico: "Sobrancelha", inicio: "10:30", duracaoMin: 20, preco: 30, status: "concluido" },
      { id: "a10", cliente: "André", profissionalId: "leo", servico: "Pigmentação", inicio: "13:00", duracaoMin: 60, preco: 120, status: "faltou" },
      { id: "a11", cliente: "Enzo", profissionalId: "leo", servico: "Corte infantil", inicio: "15:00", duracaoMin: 40, preco: 50, status: "concluido" },
    ],
    pacotes: [
      { id: "p1", cliente: "Ana", servico: "Escova", total: 4, usados: 3, validade: "2026-12-20" },
      { id: "p2", cliente: "Carlos", servico: "Corte clássico", total: 10, usados: 7, validade: "2027-01-31" },
      { id: "p3", cliente: "Maria", servico: "Hidratação", total: 5, usados: 5, validade: "2026-12-28" },
      { id: "p4", cliente: "Pedro", servico: "Barba na navalha", total: 6, usados: 4, validade: "2026-12-10" },
    ],
  };
}

const ROTULO_PACOTE = { ativo: "ativo", vencendo: "VENCENDO", vencido: "VENCIDO com saldo", esgotado: "esgotado" } as const;

export function rodarDemo(): string {
  const r = analisar(salaoDemo());
  const linhas: string[] = [
    `ARA 558 — Salões & Barbearias · demo offline (${r.nome}, ${r.dataReferencia})`,
    "",
    "Agenda por profissional (cadeira ocupada):",
  ];
  for (const p of r.profissionais) {
    linhas.push(`  ${p.nome} — comissão ${p.comissaoPct}% · ${p.minutosOcupados} min de cadeira`);
    for (const a of p.agenda) {
      const marca = a.status === "concluido" ? "✓" : a.status === "confirmado" ? "◷" : "✗ faltou";
      linhas.push(`    ${a.inicio}–${a.fim}  ${a.cliente} · ${a.servico} · ${brl(a.preco)}  ${marca}`);
    }
    if (p.cancelados) linhas.push(`    (${p.cancelados} cancelamento fora da agenda)`);
  }
  linhas.push("", "Comissões do dia (sobre o concluído):");
  for (const p of r.profissionais) {
    linhas.push(
      `  ${p.nome.padEnd(6)} faturou ${brl(p.faturamento)} em ${p.concluidos} atendimentos · comissão ${brl(p.comissao)} · ticket ${brl(p.ticketMedio)}`,
    );
  }
  linhas.push("", "Pacotes (cartela de sessões):");
  for (const p of r.pacotes) {
    const prazo =
      p.status === "vencido"
        ? `venceu há ${-p.diasParaVencer} dias`
        : `validade ${p.validade} (${p.diasParaVencer} dias)`;
    linhas.push(
      `  ${p.cliente} · ${p.servico}: ${p.restantes} de ${p.total} restantes · ${prazo} · ${ROTULO_PACOTE[p.status]}`,
    );
  }
  linhas.push(
    "",
    `Caixa do dia: faturamento ${brl(r.faturamentoDia)} · comissões ${brl(r.comissoesDia)} · líquido após comissões ${brl(r.liquidoAposComissoes)}`,
    `Atendimentos concluídos: ${r.atendimentosConcluidos} · ticket médio ${brl(r.ticketMedio)}`,
    r.conflitos.length ? `Conflitos de horário: ${r.conflitos.map((c) => c.detalhe).join("; ")}` : "Conflitos de horário: nenhum",
    "",
  );
  return linhas.join("\n");
}
