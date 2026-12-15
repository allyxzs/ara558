import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, brl, diasEntre, horaParaMin, minParaHora, resumirPacote, type Salao } from "../src/salao.ts";
import { salaoDemo } from "../src/demo.ts";

test("brl, horas e dias são determinísticos", () => {
  assert.equal(brl(1234.5), "R$ 1.234,50");
  assert.equal(brl(0), "R$ 0,00");
  assert.equal(horaParaMin("09:45"), 585);
  assert.equal(minParaHora(585), "09:45");
  assert.equal(diasEntre("2026-12-15", "2026-12-20"), 5);
  assert.equal(diasEntre("2026-12-15", "2026-12-10"), -5);
  assert.throws(() => horaParaMin("9h45"), /horário inválido/);
  assert.throws(() => diasEntre("15/12/2026", "2026-12-20"), /data inválida/);
});

test("demo: faturamento, comissões, ticket e líquido do dia", () => {
  const r = analisar(salaoDemo());
  assert.equal(r.faturamentoDia, 665);
  assert.equal(r.comissoesDia, 238.5);
  assert.equal(r.liquidoAposComissoes, 426.5);
  assert.equal(r.atendimentosConcluidos, 8);
  assert.equal(r.ticketMedio, 83.13);
  const porNome = Object.fromEntries(r.profissionais.map((p) => [p.nome, p]));
  assert.equal(porNome["Rafa"].faturamento, 195);
  assert.equal(porNome["Rafa"].comissao, 78);
  assert.equal(porNome["Bia"].comissao, 136.5);
  assert.equal(porNome["Léo"].ticketMedio, 40);
});

test("agenda ordenada, sem cancelados, com fim calculado e minutos de cadeira", () => {
  const r = analisar(salaoDemo());
  const bia = r.profissionais.find((p) => p.nome === "Bia")!;
  assert.deepEqual(bia.agenda.map((a) => a.cliente), ["Ana", "Maria", "Sofia"]);
  assert.equal(bia.agenda[1].fim, "13:00");
  assert.equal(bia.cancelados, 1);
  assert.equal(bia.minutosOcupados, 230);
  const leo = r.profissionais.find((p) => p.nome === "Léo")!;
  assert.equal(leo.faltas, 1);
  assert.equal(leo.minutosOcupados, 60); // falta não ocupa a cadeira
  assert.equal(r.conflitos.length, 0);
});

test("pacotes: restantes, vencendo, vencido com saldo, esgotado e ordem de urgência", () => {
  const r = analisar(salaoDemo());
  assert.deepEqual(r.pacotes.map((p) => p.status), ["vencido", "vencendo", "ativo", "esgotado"]);
  assert.equal(r.pacotesVencendo, 1);
  assert.equal(r.pacotesVencidosComSaldo, 1);
  assert.equal(r.pacotes[1].restantes, 1);
  assert.equal(r.pacotes[1].diasParaVencer, 5);
  // fronteira da janela: 7 dias vence, 8 não; esgotado vence o vencimento
  const base = { id: "x", cliente: "C", servico: "S", total: 4, usados: 1 };
  assert.equal(resumirPacote({ ...base, validade: "2026-12-22" }, "2026-12-15").status, "vencendo");
  assert.equal(resumirPacote({ ...base, validade: "2026-12-23" }, "2026-12-15").status, "ativo");
  assert.equal(resumirPacote({ ...base, usados: 4, validade: "2026-12-01" }, "2026-12-15").status, "esgotado");
});

test("conflito de horário é detectado só entre quem ocupa a cadeira", () => {
  const salao: Salao = {
    dataReferencia: "2026-12-15",
    profissionais: [{ id: "a", nome: "Aline", comissaoPct: 50 }],
    agendamentos: [
      { id: "1", cliente: "Um", profissionalId: "a", servico: "Corte", inicio: "09:00", duracaoMin: 60, preco: 50, status: "confirmado" },
      { id: "2", cliente: "Dois", profissionalId: "a", servico: "Barba", inicio: "09:30", duracaoMin: 30, preco: 40, status: "confirmado" },
      { id: "3", cliente: "Três", profissionalId: "a", servico: "Corte", inicio: "09:45", duracaoMin: 30, preco: 50, status: "cancelado" },
    ],
    pacotes: [],
  };
  const r = analisar(salao);
  assert.equal(r.conflitos.length, 1);
  assert.match(r.conflitos[0].detalhe, /Um .* sobrepõe Dois/);
  assert.equal(r.faturamentoDia, 0); // nada concluído ainda
  assert.equal(r.ticketMedio, 0);
});

test("validação rejeita profissional desconhecido, comissão e pacote inválidos", () => {
  const demo = salaoDemo();
  assert.throws(
    () => analisar({ ...demo, agendamentos: [{ ...demo.agendamentos[0], profissionalId: "ninguem" }] }),
    /profissional desconhecido/,
  );
  assert.throws(
    () => analisar({ ...demo, profissionais: [{ id: "x", nome: "X", comissaoPct: 120 }] }),
    /fora de 0–100/,
  );
  assert.throws(
    () => analisar({ ...demo, pacotes: [{ ...demo.pacotes[0], usados: 99 }] }),
    /usados \(99\) fora/,
  );
  assert.throws(() => analisar({ ...demo, profissionais: [] }), /ao menos um profissional/);
});
