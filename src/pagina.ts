// Página-objeto: a cadeira de barbeiro de couro vinho com o poste listrado
// girando ao lado, o espelho da parede com a agenda e as cartelas de pacote
// carimbadas. Nada de esqueleto genérico: o layout é o salão.
export const PAGINA_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 558 — Salões &amp; Barbearias</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; font-family: Georgia, "Times New Roman", serif; color: #22223b;
    background:
      repeating-linear-gradient(0deg, transparent 0 46px, rgba(29,53,87,.14) 46px 48px),
      repeating-linear-gradient(90deg, transparent 0 46px, rgba(29,53,87,.14) 46px 48px),
      linear-gradient(#f3ead2, #e9dcba);
    min-height: 100vh; padding: 18px 14px 40px;
  }
  .placa {
    max-width: 1080px; margin: 0 auto 16px; text-align: center; color: #f7f0dd;
    background: linear-gradient(#5b3a29, #432818); border: 4px solid #2e1a0e; border-radius: 14px;
    padding: 14px 18px 12px; box-shadow: 0 6px 0 rgba(46,26,14,.35);
  }
  .placa h1 { margin: 0; font-size: clamp(26px, 4.5vw, 40px); letter-spacing: .14em; }
  .placa p { margin: 4px 0 0; font-style: italic; color: #e8d5ae; }
  .salao { max-width: 1080px; margin: 0 auto; display: grid; gap: 16px;
           grid-template-columns: 92px 320px 1fr; align-items: start; }
  @media (max-width: 860px) { .salao { grid-template-columns: 72px 1fr; } .espelho { grid-column: 1 / -1; } }
  /* poste de barbeiro */
  .poste { text-align: center; }
  .poste .tampa { width: 54px; height: 20px; margin: 0 auto; background: radial-gradient(circle at 35% 30%, #f4f4f4, #9aa0a6 70%);
                  border-radius: 50% 50% 6px 6px; border: 2px solid #6f757b; }
  .poste .vidro { width: 54px; height: 330px; margin: 0 auto; border: 3px solid #6f757b; border-radius: 10px;
                  overflow: hidden; box-shadow: inset -10px 0 14px rgba(0,0,0,.25), inset 8px 0 10px rgba(255,255,255,.55);
                  background: repeating-linear-gradient(48deg, #c1272d 0 26px, #fdfaf2 26px 52px, #1d3557 52px 78px, #fdfaf2 78px 104px);
                  background-size: 100% 146px; animation: girarPoste 2.6s linear infinite; }
  .poste .base { width: 64px; height: 26px; margin: 0 auto; background: linear-gradient(#c9ccd1, #7d838a);
                 border: 2px solid #6f757b; border-radius: 4px 4px 12px 12px; }
  @keyframes girarPoste { from { background-position: 0 0; } to { background-position: 0 -146px; } }
  .poste figcaption { font-size: 12px; font-style: italic; margin-top: 6px; color: #5b5340; }
  /* cadeira */
  .palco { background: radial-gradient(ellipse at 50% 88%, rgba(91,58,41,.35), transparent 62%);
           text-align: center; padding-top: 6px; }
  .cadeira { width: 270px; max-width: 100%; transition: transform .7s cubic-bezier(.3,1.4,.4,1); transform-origin: 50% 78%; }
  .cadeira.girando { transform: rotateY(180deg) rotate(-2deg); }
  .plaquinha { display: inline-block; margin-top: 2px; background: #fdfaf2; border: 2px solid #5b3a29;
               border-radius: 4px; padding: 4px 16px; font-size: 19px; box-shadow: 0 3px 0 rgba(91,58,41,.4); }
  .cadeiras-botoes { margin-top: 12px; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
  button { font-family: inherit; cursor: pointer; }
  .cadeiras-botoes button { background: #1d3557; color: #f7f0dd; border: 2px solid #12233c; border-radius: 999px;
                            padding: 7px 16px; font-size: 15px; }
  .cadeiras-botoes button.ativo { background: #c1272d; border-color: #7e161b; }
  .girar { margin-top: 10px; background: none; border: none; color: #5b3a29; font-style: italic; font-size: 15px;
           text-decoration: underline dotted; }
  /* espelho com a agenda */
  .espelho { background: linear-gradient(160deg, #fdfaf2, #efe6cd); border: 10px solid #5b3a29; border-radius: 26px;
             box-shadow: inset 0 0 0 3px #c9a227, 0 8px 18px rgba(46,26,14,.25); padding: 18px 22px; min-height: 420px; }
  .espelho h2 { margin: 0 0 2px; font-size: 24px; }
  .espelho .sub { margin: 0 0 12px; font-style: italic; color: #6b705c; }
  .bilhete { display: flex; justify-content: space-between; gap: 12px; padding: 8px 2px;
             border-bottom: 1px dashed #b8a77e; font-size: 16px; }
  .bilhete .hora { font-weight: bold; white-space: nowrap; }
  .bilhete.faltou { opacity: .55; text-decoration: line-through; }
  .bilhete .selo { font-size: 12px; border: 1.5px solid currentColor; border-radius: 3px; padding: 0 5px;
                   transform: rotate(-3deg); white-space: nowrap; align-self: center; }
  .selo.ok { color: #2e6b46; } .selo.espera { color: #9a6b12; } .selo.nao { color: #c1272d; }
  /* caixa + cartelas + caderno */
  .embaixo { max-width: 1080px; margin: 16px auto 0; display: grid; gap: 16px; grid-template-columns: 1fr 1fr; }
  @media (max-width: 860px) { .embaixo { grid-template-columns: 1fr; } }
  .caixa { background: linear-gradient(#2f2f38, #1c1c22); color: #f7f0dd; border-radius: 16px 16px 8px 8px;
           padding: 16px 20px; border: 3px solid #101014; }
  .caixa h2 { margin: 0 0 8px; font-size: 20px; letter-spacing: .08em; }
  .caixa .visor { background: #f7f0dd; color: #22223b; border-radius: 6px; padding: 10px 14px;
                  font-family: "Courier New", monospace; font-size: 17px; line-height: 1.55; }
  .cartelas { background: #fdfaf2; border: 2px solid #b8a77e; border-radius: 10px; padding: 16px 20px; }
  .cartelas h2 { margin: 0 0 10px; font-size: 20px; }
  .cartela { border: 1.5px dashed #b8a77e; border-radius: 8px; padding: 8px 12px; margin-bottom: 8px; }
  .cartela .furos { letter-spacing: 4px; font-size: 18px; }
  .cartela.vencendo { border-color: #c1272d; background: #fdf0ec; }
  .cartela.vencido { opacity: .65; }
  .caderno { max-width: 1080px; margin: 16px auto 0; background:
               repeating-linear-gradient(0deg, #fdfaf2 0 27px, #e3d9bd 27px 28px);
             border-left: 14px solid #c1272d; border-radius: 6px; padding: 16px 20px;
             box-shadow: 0 6px 14px rgba(46,26,14,.2); }
  .caderno h2 { margin: 0 0 6px; font-size: 20px; }
  .caderno textarea { width: 100%; min-height: 130px; font-family: "Courier New", monospace; font-size: 13px;
                      background: rgba(255,255,255,.75); border: 1px solid #b8a77e; border-radius: 6px; padding: 8px; }
  .caderno button { margin-top: 10px; background: #c1272d; color: #fdfaf2; border: 2px solid #7e161b;
                    border-radius: 8px; padding: 9px 20px; font-size: 16px; }
  .rodape { max-width: 1080px; margin: 14px auto 0; text-align: center; font-style: italic; color: #5b5340; font-size: 14px; }
</style>
</head>
<body>
<header class="placa">
  <h1>✂ SALÕES &amp; BARBEARIAS</h1>
  <p>ARA 558 · agenda, comissões e pacotes — a cadeira gira, a conta fecha, nada sai da máquina</p>
</header>

<main class="salao">
  <figure class="poste" aria-label="Poste listrado de barbeiro">
    <div class="tampa"></div><div class="vidro"></div><div class="base"></div>
    <figcaption>aberto · 127.0.0.1:5580</figcaption>
  </figure>

  <section class="palco">
    <svg class="cadeira" id="cadeira" viewBox="0 0 300 360" role="img" aria-label="Cadeira de barbeiro de couro vinho">
      <rect x="78" y="18" width="144" height="128" rx="34" fill="#7e2128" stroke="#4d1218" stroke-width="5"/>
      <rect x="94" y="34" width="112" height="96" rx="24" fill="none" stroke="#a13a41" stroke-width="3" stroke-dasharray="7 6"/>
      <g fill="#e8c9a0"><circle cx="122" cy="62" r="5"/><circle cx="150" cy="62" r="5"/><circle cx="178" cy="62" r="5"/>
      <circle cx="122" cy="94" r="5"/><circle cx="150" cy="94" r="5"/><circle cx="178" cy="94" r="5"/></g>
      <rect x="128" y="2" width="44" height="26" rx="10" fill="#5b3a29" stroke="#3a2415" stroke-width="3"/>
      <path d="M52 150 q-16 44 8 66 l26 -6 q-14 -30 -8 -60 z" fill="#8c9299" stroke="#5f656c" stroke-width="4"/>
      <path d="M248 150 q16 44 -8 66 l-26 -6 q14 -30 8 -60 z" fill="#8c9299" stroke="#5f656c" stroke-width="4"/>
      <rect x="66" y="168" width="168" height="42" rx="18" fill="#8e2730" stroke="#4d1218" stroke-width="5"/>
      <rect x="66" y="168" width="168" height="14" rx="7" fill="#a13a41"/>
      <rect x="140" y="210" width="20" height="74" fill="#c9ccd1" stroke="#7d838a" stroke-width="3"/>
      <path d="M96 252 h108 l-14 22 h-80 z" fill="#9aa0a6" stroke="#6f757b" stroke-width="3"/>
      <rect x="92" y="292" width="116" height="12" rx="6" fill="#5f656c"/>
      <ellipse cx="150" cy="326" rx="104" ry="20" fill="#c9ccd1" stroke="#7d838a" stroke-width="4"/>
      <ellipse cx="150" cy="320" rx="104" ry="20" fill="#e4e7ea" stroke="#7d838a" stroke-width="3"/>
    </svg>
    <div><span class="plaquinha" id="plaquinha">carregando…</span></div>
    <div class="cadeiras-botoes" id="botoes"></div>
    <button class="girar" id="girar" type="button">girar a cadeira para o próximo profissional ↻</button>
  </section>

  <section class="espelho" aria-label="Agenda no espelho">
    <h2 id="espelho-titulo">Agenda do dia</h2>
    <p class="sub" id="espelho-sub">refletindo os horários…</p>
    <div id="agenda"></div>
  </section>
</main>

<section class="embaixo">
  <div class="caixa">
    <h2>🧾 CAIXA DO DIA</h2>
    <div class="visor" id="caixa">—</div>
  </div>
  <div class="cartelas">
    <h2>Cartelas de pacote</h2>
    <div id="pacotes">—</div>
  </div>
</section>

<section class="caderno">
  <h2>Caderno de marcações (JSON do seu salão)</h2>
  <p>Edite profissionais, agendamentos e pacotes e feche o caixa: o cálculo roda aqui mesmo, via <code>POST /api/analisar</code>.</p>
  <textarea id="json" spellcheck="false"></textarea>
  <button id="analisar" type="button">Fechar o caixa do dia</button>
  <p id="erro" role="alert"></p>
</section>

<p class="rodape">Local e privado: servidor só em 127.0.0.1:5580, sem nuvem, sem conta, sem telemetria. Os números são os que você lançar.</p>

<script>
const brl = v => "R$ " + v.toFixed(2).replace(".", ",").replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let resumo = null, atual = 0;

function mostrarProfissional(i) {
  atual = i;
  const p = resumo.profissionais[i];
  document.getElementById("plaquinha").textContent = p.nome + " · comissão " + p.comissaoPct + "%";
  document.getElementById("espelho-titulo").textContent = "Agenda de " + p.nome;
  document.getElementById("espelho-sub").textContent =
    resumo.dataReferencia + " · " + p.minutosOcupados + " min de cadeira · faturou " + brl(p.faturamento) +
    " · comissão " + brl(p.comissao) + (p.cancelados ? " · " + p.cancelados + " cancelamento" : "");
  document.getElementById("agenda").innerHTML = p.agenda.map(a => {
    const selo = a.status === "concluido" ? '<span class="selo ok">feito ✓</span>'
      : a.status === "confirmado" ? '<span class="selo espera">confirmado ◷</span>'
      : '<span class="selo nao">faltou ✗</span>';
    return '<div class="bilhete' + (a.status === "faltou" ? " faltou" : "") + '">' +
      '<span class="hora">' + a.inicio + "–" + a.fim + "</span>" +
      "<span>" + esc(a.cliente) + " · " + esc(a.servico) + "</span>" +
      "<span>" + brl(a.preco) + "</span>" + selo + "</div>";
  }).join("") || "<p>Cadeira livre o dia todo.</p>";
  document.querySelectorAll("#botoes button").forEach((b, j) => b.classList.toggle("ativo", j === i));
}

function mostrar(r) {
  resumo = r;
  document.getElementById("botoes").innerHTML =
    r.profissionais.map((p, i) => '<button type="button" data-i="' + i + '">' + esc(p.nome) + "</button>").join("");
  document.querySelectorAll("#botoes button").forEach(b =>
    b.addEventListener("click", () => mostrarProfissional(Number(b.dataset.i))));
  mostrarProfissional(0);
  document.getElementById("caixa").innerHTML =
    "faturamento&nbsp;&nbsp;" + brl(r.faturamentoDia) + "<br>" +
    "comissões&nbsp;&nbsp;&nbsp;&nbsp;" + brl(r.comissoesDia) + "<br>" +
    "líquido&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;" + brl(r.liquidoAposComissoes) + "<br>" +
    r.atendimentosConcluidos + " atendimentos · ticket " + brl(r.ticketMedio) +
    (r.conflitos.length ? "<br>⚠ " + r.conflitos.map(c => esc(c.detalhe)).join("<br>⚠ ") : "<br>sem conflito de horário");
  const rotulo = { ativo: "ativo", vencendo: "VENCENDO", vencido: "VENCIDO com saldo", esgotado: "esgotado" };
  document.getElementById("pacotes").innerHTML = r.pacotes.map(p =>
    '<div class="cartela ' + p.status + '"><strong>' + esc(p.cliente) + "</strong> · " + esc(p.servico) +
    '<br><span class="furos">' + "●".repeat(p.usados) + "○".repeat(p.restantes) + "</span> " +
    p.restantes + " de " + p.total + " restantes · validade " + p.validade + " · <em>" + rotulo[p.status] + "</em></div>"
  ).join("") || "<p>Nenhum pacote lançado.</p>";
}

document.getElementById("girar").addEventListener("click", () => {
  const c = document.getElementById("cadeira");
  c.classList.toggle("girando");
  if (resumo) mostrarProfissional((atual + 1) % resumo.profissionais.length);
});
document.getElementById("analisar").addEventListener("click", async () => {
  const erro = document.getElementById("erro");
  try {
    const corpo = JSON.parse(document.getElementById("json").value);
    const resp = await fetch("/api/analisar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    const dados = await resp.json();
    if (!resp.ok) throw new Error(dados.erro || "erro inesperado");
    erro.textContent = "";
    mostrar(dados);
  } catch (e) { erro.textContent = "⚠ " + e.message; }
});

fetch("/api/demo").then(r => r.json()).then(d => {
  document.getElementById("json").value = JSON.stringify(d.salao, null, 2);
  mostrar(d.resumo);
});
</script>
</body>
</html>
`;
