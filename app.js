const GRUPOS = [
  {
    nr: "NR-1",
    titulo: "Disposições gerais e gerenciamento de riscos",
    itens: [
      "Programa de Gerenciamento de Riscos (PGR) atualizado e acessível",
      "Inventário de riscos revisado nos últimos 2 anos",
      "Trabalhadores informados sobre os riscos do ambiente",
      "Ordens de serviço de segurança emitidas e assinadas",
    ],
  },
  {
    nr: "NR-6",
    titulo: "Equipamentos de Proteção Individual (EPI)",
    itens: [
      "EPIs fornecidos gratuitamente e com Certificado de Aprovação (CA) válido",
      "Ficha de entrega de EPI assinada e atualizada",
      "Treinamento de uso correto do EPI registrado",
      "EPIs danificados substituídos imediatamente",
    ],
  },
  {
    nr: "NR-12",
    titulo: "Segurança em máquinas e equipamentos",
    itens: [
      "Proteções fixas e móveis instaladas nas zonas de risco",
      "Dispositivos de parada de emergência acessíveis e funcionais",
      "Manutenção preventiva registrada e em dia",
      "Operadores capacitados e autorizados para cada máquina",
    ],
  },
  {
    nr: "NR-17",
    titulo: "Ergonomia",
    itens: [
      "Postos de trabalho com mobiliário ajustável",
      "Pausas para descanso previstas na jornada",
      "Levantamento manual de cargas dentro dos limites seguros",
      "Avaliação ergonômica preliminar realizada",
    ],
  },
  {
    nr: "NR-23",
    titulo: "Proteção contra incêndios",
    itens: [
      "Extintores dentro do prazo de validade e sinalizados",
      "Rotas de fuga desobstruídas e sinalizadas",
      "Brigada de incêndio treinada e identificada",
      "Simulado de abandono realizado no último ano",
    ],
  },
  {
    nr: "NR-24",
    titulo: "Condições sanitárias e de conforto",
    itens: [
      "Instalações sanitárias limpas e em número suficiente",
      "Água potável disponível em pontos acessíveis",
      "Local de refeição adequado e higienizado",
      "Vestiários com armários individuais",
    ],
  },
  {
    nr: "NR-35",
    titulo: "Trabalho em altura",
    itens: [
      "Análise de Risco (AR) emitida antes do início da atividade",
      "Permissão de Trabalho (PT) preenchida e assinada",
      "Trabalhadores com capacitação de NR-35 válida e ASO com aptidão para altura",
      "Sistema de proteção contra quedas inspecionado (cinto, talabarte e ponto de ancoragem)",
    ],
  },
];

const ROTULOS = { conforme: "Conforme", nao: "Não conforme", na: "N/A" };

const estado = JSON.parse(localStorage.getItem("sst-checklist") || "{}");
estado.respostas = estado.respostas || {};
estado.observacoes = estado.observacoes || {};

let filtro = "todos"; // todos | pendentes | nao

const checklistEl = document.getElementById("checklist");
const barraFill = document.getElementById("barra-fill");
const progressoTexto = document.getElementById("progresso-texto");
const empresaEl = document.getElementById("empresa");
const inspetorEl = document.getElementById("inspetor");
const dataEl = document.getElementById("data");

empresaEl.value = estado.empresa || "";
inspetorEl.value = estado.inspetor || "";
dataEl.value = estado.data || new Date().toISOString().slice(0, 10);

function salvar() {
  estado.empresa = empresaEl.value;
  estado.inspetor = inspetorEl.value;
  estado.data = dataEl.value;
  localStorage.setItem("sst-checklist", JSON.stringify(estado));
}

function escapar(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function totalItens() {
  return GRUPOS.reduce((soma, g) => soma + g.itens.length, 0);
}

function resumoPorGrupo() {
  return GRUPOS.map((grupo, gi) => {
    const r = { nr: grupo.nr, total: grupo.itens.length, conforme: 0, nao: 0, na: 0, pendente: 0 };
    grupo.itens.forEach((_, ii) => {
      const v = estado.respostas[`${gi}-${ii}`];
      if (v === "conforme") r.conforme++;
      else if (v === "nao") r.nao++;
      else if (v === "na") r.na++;
      else r.pendente++;
    });
    return r;
  });
}

function atualizarProgresso() {
  const respostas = Object.values(estado.respostas);
  const conformes = respostas.filter((r) => r === "conforme").length;
  const respondidos = respostas.length;
  const total = totalItens();
  const pct = total ? Math.round((conformes / total) * 100) : 0;
  barraFill.style.width = pct + "%";
  const rotuloRespondidos = respondidos === 1 ? "respondido" : "respondidos";
  progressoTexto.textContent = `${conformes} de ${total} itens conformes (${pct}%) · ${respondidos} ${rotuloRespondidos}`;
}

function itemVisivel(chave) {
  const v = estado.respostas[chave];
  if (filtro === "pendentes") return !v;
  if (filtro === "nao") return v === "nao";
  return true;
}

function renderizar() {
  checklistEl.innerHTML = "";
  let algumVisivel = false;
  GRUPOS.forEach((grupo, gi) => {
    const visiveis = grupo.itens.filter((_, ii) => itemVisivel(`${gi}-${ii}`));
    if (!visiveis.length) return;
    algumVisivel = true;
    const secao = document.createElement("div");
    secao.className = "grupo";
    secao.innerHTML = `<h2>${grupo.nr}</h2><p class="nr-desc">${grupo.titulo}</p>`;
    grupo.itens.forEach((texto, ii) => {
      const chave = `${gi}-${ii}`;
      if (!itemVisivel(chave)) return;
      const item = document.createElement("div");
      item.className = "item";
      const linha = document.createElement("div");
      linha.className = "item-linha";
      const p = document.createElement("p");
      p.textContent = texto;
      const opcoes = document.createElement("div");
      opcoes.className = "opcoes";
      Object.entries(ROTULOS).forEach(([valor, rotulo]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = rotulo;
        btn.setAttribute("aria-pressed", estado.respostas[chave] === valor ? "true" : "false");
        if (estado.respostas[chave] === valor) btn.className = `ativo-${valor}`;
        btn.addEventListener("click", () => {
          estado.respostas[chave] = valor;
          salvar();
          renderizar();
        });
        opcoes.appendChild(btn);
      });
      const statusImpresso = document.createElement("span");
      statusImpresso.className = "status-impresso";
      statusImpresso.textContent = ROTULOS[estado.respostas[chave]] || "Pendente";
      linha.append(p, opcoes, statusImpresso);
      item.appendChild(linha);
      if (estado.respostas[chave] === "nao") {
        const obs = document.createElement("textarea");
        obs.className = "observacao";
        obs.rows = 2;
        obs.placeholder = "Observação: o que foi encontrado, responsável e prazo de correção";
        obs.value = estado.observacoes[chave] || "";
        obs.setAttribute("aria-label", `Observação sobre: ${texto}`);
        obs.addEventListener("input", () => {
          estado.observacoes[chave] = obs.value;
          salvar();
        });
        item.appendChild(obs);
      }
      secao.appendChild(item);
    });
    checklistEl.appendChild(secao);
  });
  if (!algumVisivel) {
    checklistEl.innerHTML = `<p class="vazio">Nenhum item neste filtro. 🎉</p>`;
  }
  atualizarProgresso();
}

document.querySelectorAll("[data-filtro]").forEach((btn) => {
  btn.addEventListener("click", () => {
    filtro = btn.dataset.filtro;
    document.querySelectorAll("[data-filtro]").forEach((b) =>
      b.classList.toggle("ativo", b === btn)
    );
    renderizar();
  });
});

function montarRelatorio() {
  const naoConformes = [];
  GRUPOS.forEach((grupo, gi) => {
    grupo.itens.forEach((texto, ii) => {
      const chave = `${gi}-${ii}`;
      if (estado.respostas[chave] === "nao") {
        naoConformes.push({ nr: grupo.nr, texto, obs: (estado.observacoes[chave] || "").trim() });
      }
    });
  });
  const total = totalItens();
  const conformes = Object.values(estado.respostas).filter((r) => r === "conforme").length;
  const pendentes = total - Object.keys(estado.respostas).length;
  const data = dataEl.value
    ? new Date(dataEl.value + "T12:00:00").toLocaleDateString("pt-BR")
    : new Date().toLocaleDateString("pt-BR");
  return { naoConformes, total, conformes, pendentes, data, porGrupo: resumoPorGrupo() };
}

document.getElementById("btn-relatorio").addEventListener("click", () => {
  const r = montarRelatorio();
  const pct = r.total ? Math.round((r.conformes / r.total) * 100) : 0;
  const linhasGrupo = r.porGrupo
    .map((g) => `<tr><td>${g.nr}</td><td>${g.conforme}/${g.total}</td><td>${g.nao}</td><td>${g.na}</td><td>${g.pendente}</td></tr>`)
    .join("");
  const corpo = document.getElementById("relatorio-corpo");
  corpo.innerHTML = `
    <p><strong>Local:</strong> ${escapar(empresaEl.value || "não informado")}<br>
    <strong>Inspetor:</strong> ${escapar(inspetorEl.value || "não informado")}<br>
    <strong>Data:</strong> ${r.data}<br>
    <strong>Conformidade:</strong> ${r.conformes} de ${r.total} itens (${pct}%) · ${r.pendentes} pendente(s)</p>
    <h3>Resumo por norma</h3>
    <table class="resumo">
      <thead><tr><th>Norma</th><th>Conformes</th><th>Não conformes</th><th>N/A</th><th>Pendentes</th></tr></thead>
      <tbody>${linhasGrupo}</tbody>
    </table>
    <h3>Não conformidades encontradas (${r.naoConformes.length})</h3>
    ${r.naoConformes.length
      ? `<ul>${r.naoConformes
          .map((n) => `<li><strong>${n.nr}</strong> — ${escapar(n.texto)}${n.obs ? `<br><em>Observação:</em> ${escapar(n.obs)}` : ""}</li>`)
          .join("")}</ul>`
      : "<p>Nenhuma não conformidade registrada. 🎉</p>"}`;
  document.getElementById("relatorio").hidden = false;
  document.getElementById("relatorio").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("btn-baixar").addEventListener("click", () => {
  const r = montarRelatorio();
  const pct = r.total ? Math.round((r.conformes / r.total) * 100) : 0;
  const linhas = [
    "RELATÓRIO DE INSPEÇÃO — SST CHECKLIST",
    `Local: ${empresaEl.value || "não informado"}`,
    `Inspetor: ${inspetorEl.value || "não informado"}`,
    `Data: ${r.data}`,
    `Conformidade: ${r.conformes} de ${r.total} itens (${pct}%) · ${r.pendentes} pendente(s)`,
    "",
    "RESUMO POR NORMA",
    ...r.porGrupo.map((g) => `${g.nr}: ${g.conforme}/${g.total} conformes, ${g.nao} não conforme(s), ${g.na} N/A, ${g.pendente} pendente(s)`),
    "",
    `NÃO CONFORMIDADES (${r.naoConformes.length})`,
    ...(r.naoConformes.length
      ? r.naoConformes.map((n, i) => `${i + 1}. ${n.nr} — ${n.texto}${n.obs ? `\n   Observação: ${n.obs}` : ""}`)
      : ["Nenhuma não conformidade registrada."]),
  ];
  const blob = new Blob([linhas.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `relatorio-sst-${dataEl.value || "inspeccao"}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  estado.respostas = {};
  estado.observacoes = {};
  filtro = "todos";
  document.querySelectorAll("[data-filtro]").forEach((b) =>
    b.classList.toggle("ativo", b.dataset.filtro === "todos")
  );
  salvar();
  document.getElementById("relatorio").hidden = true;
  renderizar();
});

document.getElementById("btn-imprimir").addEventListener("click", () => window.print());

empresaEl.addEventListener("input", salvar);
inspetorEl.addEventListener("input", salvar);
dataEl.addEventListener("change", salvar);

renderizar();
