import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rodarDemo, salaoDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";
import { analisar } from "../src/salao.ts";

test("demo é determinística e traz os números conferidos", () => {
  assert.equal(rodarDemo(), rodarDemo());
  const texto = rodarDemo();
  assert.match(texto, /Salões & Barbearias/);
  assert.match(texto, /faturamento R\$ 665,00 · comissões R\$ 238,50 · líquido após comissões R\$ 426,50/);
  assert.match(texto, /ticket médio R\$ 83,13/);
  assert.match(texto, /Ana · Escova: 1 de 4 restantes .* VENCENDO/);
  assert.match(texto, /Conflitos de horário: nenhum/);
});

test("gráfico SVG é determinístico e bate com assets/grafico.svg", () => {
  assert.equal(graficoSVG(), graficoSVG());
  const salvo = readFileSync(new URL("../assets/grafico.svg", import.meta.url), "utf-8");
  assert.equal(graficoSVG(), salvo);
  assert.match(salvo, /Faturamento do dia por profissional/);
  assert.match(salvo, /R\$ 390,00/);
});

test("exemplo/salao.json analisa igual à demo", () => {
  const exemplo = JSON.parse(readFileSync(new URL("../exemplo/salao.json", import.meta.url), "utf-8"));
  assert.deepEqual(analisar(exemplo), analisar(salaoDemo()));
});
