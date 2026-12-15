import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const bin = new URL("../bin/ara558", import.meta.url).pathname;
const exemplo = new URL("../exemplo/salao.json", import.meta.url).pathname;

test("CLI --version, demo, grafico e analisar no exemplo", () => {
  assert.match(execFileSync(bin, ["--version"], { encoding: "utf-8" }), /ara558 1\.0\.0/);
  assert.match(execFileSync(bin, ["demo"], { encoding: "utf-8" }), /Salões & Barbearias/);
  assert.match(execFileSync(bin, ["grafico"], { encoding: "utf-8" }), /<svg/);
  const resumo = JSON.parse(execFileSync(bin, ["analisar", exemplo], { encoding: "utf-8" }));
  assert.equal(resumo.faturamentoDia, 665);
  assert.equal(resumo.ticketMedio, 83.13);
});
