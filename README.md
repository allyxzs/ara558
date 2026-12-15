# ARA 558 — Salões & Barbearias

![Demonstração do ARA 558](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 558">

**A cadeira gira, o poste listrado acende e a conta do dia fecha: agenda por profissional, comissões, pacotes de serviços e caixa — tudo na sua máquina.**

Família ARA 5xx (Agentes de Domínio). Local e privado: roda em `127.0.0.1:5580`, TypeScript com tipos erasáveis no Node 22+ (type stripping nativo), zero dependências, sem CDN e sem mandar dado algum para fora da máquina. Não há integração com agenda online, maquininha ou IA — os números são os que você lançar no JSON ou no caderno de marcações da página.

## O que faz

- **Agenda por profissional** — horários do dia ordenados por cadeira, com início–fim calculados, minutos de cadeira ocupada e selos de feito/confirmado/faltou (cancelamentos ficam fora da agenda, mas são contados).
- **Conflito de horário** — se dois atendimentos do mesmo profissional se sobrepõem (concluído ou confirmado), o agente aponta o choque com nomes e horários.
- **Comissões** — percentual de cada profissional sobre o faturamento **concluído** do dia, com faturamento, nº de atendimentos e ticket por profissional.
- **Pacotes de serviços** — cartela de sessões com restantes, dias para vencer e status: `ativo`, `vencendo` (validade em até 7 dias), `vencido` com saldo sobrando ou `esgotado`, ordenados por urgência.
- **Caixa do dia** — faturamento total, total de comissões, líquido após comissões (antes dos demais custos do salão), atendimentos concluídos e ticket médio.
- **Interface web** em forma de salão: poste de barbeiro listrado girando, cadeira de couro vinho que gira para trocar de profissional, espelho com a agenda, cartelas de pacote carimbadas e o caderno de marcações em JSON.
- **Gráfico SVG** gerado pelo próprio código (comando `grafico`), determinístico byte a byte: faturamento por profissional com a comissão sobreposta, nas cores do poste.

## Exemplo conferido (demo)

`./bin/ara558 demo` usa um salão fictício fixo (Navalha & Brilho, dia de referência 2026-12-15) e imprime exatamente:

```text
ARA 558 — Salões & Barbearias · demo offline (Navalha & Brilho (fictício), 2026-12-15)

Agenda por profissional (cadeira ocupada):
  Rafa — comissão 40% · 205 min de cadeira
    09:00–09:45  Carlos · Corte clássico · R$ 60,00  ✓
    10:00–10:40  Pedro · Barba na navalha · R$ 45,00  ✓
    11:00–12:10  João · Corte + barba · R$ 90,00  ✓
    14:00–14:50  Miguel · Corte degradê · R$ 60,00  ◷
  Bia — comissão 35% · 230 min de cadeira
    09:30–10:30  Ana · Escova · R$ 80,00  ✓
    11:00–13:00  Maria · Coloração · R$ 220,00  ✓
    14:30–15:20  Sofia · Hidratação · R$ 90,00  ✓
    (1 cancelamento fora da agenda)
  Léo — comissão 30% · 60 min de cadeira
    10:30–10:50  Tiago · Sobrancelha · R$ 30,00  ✓
    13:00–14:00  André · Pigmentação · R$ 120,00  ✗ faltou
    15:00–15:40  Enzo · Corte infantil · R$ 50,00  ✓

Comissões do dia (sobre o concluído):
  Rafa   faturou R$ 195,00 em 3 atendimentos · comissão R$ 78,00 · ticket R$ 65,00
  Bia    faturou R$ 390,00 em 3 atendimentos · comissão R$ 136,50 · ticket R$ 130,00
  Léo    faturou R$ 80,00 em 2 atendimentos · comissão R$ 24,00 · ticket R$ 40,00

Pacotes (cartela de sessões):
  Pedro · Barba na navalha: 2 de 6 restantes · venceu há 5 dias · VENCIDO com saldo
  Ana · Escova: 1 de 4 restantes · validade 2026-12-20 (5 dias) · VENCENDO
  Carlos · Corte clássico: 3 de 10 restantes · validade 2027-01-31 (47 dias) · ativo
  Maria · Hidratação: 0 de 5 restantes · validade 2026-12-28 (13 dias) · esgotado

Caixa do dia: faturamento R$ 665,00 · comissões R$ 238,50 · líquido após comissões R$ 426,50
Atendimentos concluídos: 8 · ticket médio R$ 83,13
Conflitos de horário: nenhum
```

Repare: confirmado ainda não entra no faturamento nem na comissão, falta não ocupa a cadeira e cancelamento sai da agenda — o caixa só conta o que foi concluído.

![O salão do ARA 558: poste, cadeira e espelho com a agenda](assets/print.png)

![Gráfico gerado pelo próprio ARA 558](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo). Sem `npm install`: zero dependências.

```sh
./bin/ara558 demo                          # demonstração determinística offline
./bin/ara558 analisar exemplo/salao.json   # agenda, comissões, pacotes e caixa (JSON)
./bin/ara558 grafico > assets/grafico.svg  # gráfico SVG determinístico
./bin/ara558 serve                         # interface web em http://127.0.0.1:5580
./bin/ara558 --version
make check                                 # testes + diff do gráfico + demo + exemplo
```

## Formato do JSON

```json
{
  "nome": "Meu salão",
  "dataReferencia": "2026-12-15",
  "profissionais": [{ "id": "rafa", "nome": "Rafa", "comissaoPct": 40 }],
  "agendamentos": [{
    "id": "a1", "cliente": "Carlos", "profissionalId": "rafa",
    "servico": "Corte clássico", "inicio": "09:00", "duracaoMin": 45,
    "preco": 60, "status": "concluido"
  }],
  "pacotes": [{
    "id": "p1", "cliente": "Ana", "servico": "Escova",
    "total": 4, "usados": 3, "validade": "2026-12-20"
  }]
}
```

`status` aceita `concluido`, `confirmado`, `cancelado` e `faltou`. A `dataReferencia` é o dia da agenda e a base do vencimento dos pacotes — como ela vem no arquivo (e não do relógio), a mesma entrada sempre produz a mesma saída. Veja `exemplo/salao.json` completo.

## API local

| Rota | O que devolve |
|---|---|
| `GET /` | a página do salão (cadeira + poste + espelho) |
| `GET /api/health` | `{"ok":true,"agente":"ara558","porta":5580}` |
| `GET /api/demo` | `{ salao, resumo }` da demo fictícia |
| `POST /api/analisar` | corpo = JSON do salão; devolve o resumo completo (400 com `erro` se inválido) |

## Testes

```sh
node --test tests/*.test.ts   # ou: make test
```

13 testes cobrindo o núcleo (faturamento, comissões, ticket, agenda ordenada, minutos de cadeira, pacotes e fronteira dos 7 dias, conflito de horário, validação), demo/gráfico determinísticos (com diff contra `assets/grafico.svg`), o exemplo JSON, a CLI e o servidor (health, demo, página, POST válido e inválido).

## Privacidade

Servidor só em `127.0.0.1:5580`, sem rede externa, sem CDN, sem telemetria e sem conta. Agenda e caixa do seu salão não saem da máquina.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
