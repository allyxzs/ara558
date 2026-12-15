// ARA 558 — Salões & Barbearias: agenda, comissões e pacotes, local e privado.
import { readFileSync } from "node:fs";
import { analisar, type Salao } from "./salao.ts";
import { rodarDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 558 — Salões & Barbearias (local e privado)
Uso:
  ara558 demo                        demonstração determinística offline
  ara558 analisar arquivo.json       agenda, comissões, pacotes e caixa do dia
                                     (exemplo: exemplo/salao.json)
  ara558 grafico                     gráfico SVG no stdout
  ara558 serve                       interface web em http://127.0.0.1:5580
  ara558 --version | --help
`;

export function executar(args: string[]): void {
  const [comando, ...resto] = args;
  switch (comando) {
    case undefined:
    case "--help":
    case "-h":
    case "help":
      process.stdout.write(USO);
      break;
    case "--version":
    case "version":
      console.log("ara558", VERSAO);
      break;
    case "demo":
      process.stdout.write(rodarDemo());
      break;
    case "grafico":
      process.stdout.write(graficoSVG());
      break;
    case "analisar": {
      if (!resto[0]) throw new Error("uso: ara558 analisar arquivo.json");
      const salao = JSON.parse(readFileSync(resto[0], "utf-8")) as Salao;
      console.log(JSON.stringify(analisar(salao), null, 2));
      break;
    }
    case "serve":
      servir();
      break;
    default:
      process.stdout.write(USO);
      process.exitCode = 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    executar(process.argv.slice(2));
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
