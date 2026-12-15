import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { salaoDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health e demo", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara558", porta: 5580 });
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.resumo.faturamentoDia, 665);
  assert.equal(demo.salao.profissionais.length, 3);
});

test("página é a cadeira de barbeiro com poste listrado", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes("poste") && html.includes("cadeira") && html.includes("Cartelas de pacote"));
  assert.ok(html.includes("girar a cadeira"));
});

test("POST /api/analisar fecha o caixa e rejeita JSON inválido", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(salaoDemo()),
  });
  const resumo = await r.json();
  assert.equal(r.status, 200);
  assert.equal(resumo.comissoesDia, 238.5);
  assert.equal(resumo.pacotesVencendo, 1);

  const ruim = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataReferencia: "2026-12-15", profissionais: [], agendamentos: [], pacotes: [] }),
  });
  assert.equal(ruim.status, 400);
  assert.match((await ruim.json()).erro, /ao menos um profissional/);

  const rota = await fetch(`${base}/api/nada`);
  assert.equal(rota.status, 404);
});
