// Gráfico SVG gerado pelo próprio código, determinístico byte a byte:
// faturamento por profissional (barra azul-marinho) com a comissão em
// vermelho sobreposta — as cores do poste de barbeiro.
import { analisar, brl } from "./salao.ts";
import { salaoDemo } from "./demo.ts";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function graficoSVG(): string {
  const r = analisar(salaoDemo());
  const W = 720;
  const H = 360;
  const base = 300;
  const topo = 70;
  const max = Math.max(...r.profissionais.map((p) => p.faturamento), 1);
  const larguraBarra = 110;
  const passo = 190;
  const x0 = 110;

  const barras = r.profissionais
    .map((p, i) => {
      const x = x0 + i * passo;
      const hFat = Math.round(((base - topo) * p.faturamento) / max);
      const hCom = Math.round(((base - topo) * p.comissao) / max);
      return [
        `<rect x="${x}" y="${base - hFat}" width="${larguraBarra}" height="${hFat}" rx="6" fill="#1d3557"/>`,
        `<rect x="${x}" y="${base - hCom}" width="${larguraBarra}" height="${hCom}" rx="6" fill="#c1272d"/>`,
        `<text x="${x + larguraBarra / 2}" y="${base - hFat - 10}" text-anchor="middle" font-family="Georgia,serif" font-size="17" fill="#22223b">${esc(brl(p.faturamento))}</text>`,
        `<text x="${x + larguraBarra / 2}" y="${base + 26}" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#22223b">${esc(p.nome)} (${p.comissaoPct}%)</text>`,
        `<text x="${x + larguraBarra / 2}" y="${base + 48}" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#6b705c">comissão ${esc(brl(p.comissao))}</text>`,
      ].join("\n");
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Faturamento e comissão por profissional">
<rect width="${W}" height="${H}" fill="#f7f0dd"/>
<text x="36" y="42" font-family="Georgia,serif" font-size="24" fill="#22223b">Faturamento do dia por profissional</text>
<text x="36" y="64" font-family="Georgia,serif" font-size="14" fill="#6b705c">${esc(r.nome)} · ${r.dataReferencia} · total ${esc(brl(r.faturamentoDia))} · ticket médio ${esc(brl(r.ticketMedio))}</text>
<line x1="60" y1="${base}" x2="${W - 40}" y2="${base}" stroke="#22223b" stroke-width="3"/>
${barras}
<rect x="470" y="26" width="18" height="18" rx="3" fill="#1d3557"/><text x="496" y="41" font-family="Georgia,serif" font-size="14" fill="#22223b">faturamento</text>
<rect x="470" y="50" width="18" height="18" rx="3" fill="#c1272d"/><text x="496" y="65" font-family="Georgia,serif" font-size="14" fill="#22223b">comissão</text>
</svg>
`;
}
