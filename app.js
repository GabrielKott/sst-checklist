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
const GRAVIDADES = { leve: "Leve", moderada: "Moderada", grave: "Grave" };
const ORDEM_GRAVIDADE = { grave: 0, moderada: 1, leve: 2 };

const estado = JSON.parse(localStorage.getItem("sst-checklist") || "{}");
estado.respostas = estado.respostas || {};
estado.observacoes = estado.observacoes || {};
estado.gravidades = estado.gravidades || {};
estado.responsaveis = estado.responsaveis || {};
estado.prazos = estado.prazos || {};
estado.concluidas = estado.concluidas || {};

let filtro = "todos"; // todos | pendentes | nao
let busca = "";

const checklistEl = document.getElementById("checklist");
const barraFill = document.getElementById("barra-fill");
const progressoTexto = document.getElementById("progresso-texto");
const empresaEl = document.getElementById("empresa");
const inspetorEl = document.getElementById("inspetor");
const dataEl = document.getElementById("data");
const buscaEl = document.getElementById("busca");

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

function dataValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = new Date(valor + "T12:00:00");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
}

function formatarData(valor) {
  return dataValida(valor) ? new Date(valor + "T12:00:00").toLocaleDateString("pt-BR") : "";
}

function prazoVencido(prazo, hoje = new Date().toISOString().slice(0, 10)) {
  return dataValida(prazo) && prazo < hoje;
}

function diasAtePrazo(prazo, hoje = new Date().toISOString().slice(0, 10)) {
  if (!dataValida(prazo) || !dataValida(hoje)) return null;
  const ms = new Date(prazo + "T12:00:00Z") - new Date(hoje + "T12:00:00Z");
  return Math.round(ms / 86400000);
}

function rotuloPrazoProximo(n) {
  if (!n.proximo) return "";
  if (n.diasAtePrazo === 0) return "vence hoje";
  if (n.diasAtePrazo === 1) return "vence amanhã";
  return `vence em ${n.diasAtePrazo} dias`;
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

function normalizar(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function itemVisivel(chave, grupo, texto) {
  const v = estado.respostas[chave];
  if (filtro === "pendentes" && v) return false;
  if (filtro === "nao" && v !== "nao") return false;
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  if (!termos.length) return true;
  const alvo = normalizar(`${grupo.nr} ${grupo.titulo} ${texto}`);
  return termos.every((termo) => alvo.includes(termo));
}

function renderizar() {
  checklistEl.innerHTML = "";
  let algumVisivel = false;
  GRUPOS.forEach((grupo, gi) => {
    const visiveis = grupo.itens.filter((texto, ii) => itemVisivel(`${gi}-${ii}`, grupo, texto));
    if (!visiveis.length) return;
    algumVisivel = true;
    const secao = document.createElement("div");
    secao.className = "grupo";
    secao.innerHTML = `<h2>${grupo.nr}</h2><p class="nr-desc">${grupo.titulo}</p>`;
    grupo.itens.forEach((texto, ii) => {
      const chave = `${gi}-${ii}`;
      if (!itemVisivel(chave, grupo, texto)) return;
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
        const linhaGravidade = document.createElement("div");
        linhaGravidade.className = "gravidade";
        const rotuloGravidade = document.createElement("label");
        rotuloGravidade.textContent = "Gravidade:";
        const selectGravidade = document.createElement("select");
        selectGravidade.setAttribute("aria-label", `Gravidade da não conformidade: ${texto}`);
        Object.entries(GRAVIDADES).forEach(([valor, rotulo]) => {
          const opcao = document.createElement("option");
          opcao.value = valor;
          opcao.textContent = rotulo;
          selectGravidade.appendChild(opcao);
        });
        selectGravidade.value = GRAVIDADES[estado.gravidades[chave]] ? estado.gravidades[chave] : "moderada";
        selectGravidade.addEventListener("change", () => {
          estado.gravidades[chave] = selectGravidade.value;
          salvar();
        });
        rotuloGravidade.appendChild(selectGravidade);
        linhaGravidade.appendChild(rotuloGravidade);
        item.appendChild(linhaGravidade);
        const linhaPlano = document.createElement("div");
        linhaPlano.className = "plano-acao";
        const rotuloResponsavel = document.createElement("label");
        rotuloResponsavel.textContent = "Responsável pela correção:";
        const inputResponsavel = document.createElement("input");
        inputResponsavel.type = "text";
        inputResponsavel.maxLength = 100;
        inputResponsavel.placeholder = "Nome ou setor";
        inputResponsavel.value = estado.responsaveis[chave] || "";
        inputResponsavel.setAttribute("aria-label", `Responsável pela correção: ${texto}`);
        inputResponsavel.addEventListener("input", () => {
          estado.responsaveis[chave] = inputResponsavel.value;
          salvar();
        });
        rotuloResponsavel.appendChild(inputResponsavel);
        const rotuloPrazo = document.createElement("label");
        rotuloPrazo.textContent = "Prazo:";
        const inputPrazo = document.createElement("input");
        inputPrazo.type = "date";
        inputPrazo.value = dataValida(estado.prazos[chave]) ? estado.prazos[chave] : "";
        inputPrazo.setAttribute("aria-label", `Prazo de correção: ${texto}`);
        inputPrazo.addEventListener("change", () => {
          if (dataValida(inputPrazo.value)) estado.prazos[chave] = inputPrazo.value;
          else delete estado.prazos[chave];
          salvar();
        });
        rotuloPrazo.appendChild(inputPrazo);
        const rotuloConcluida = document.createElement("label");
        const inputConcluida = document.createElement("input");
        inputConcluida.type = "checkbox";
        inputConcluida.checked = estado.concluidas[chave] === true;
        inputConcluida.setAttribute("aria-label", `Correção concluída: ${texto}`);
        inputConcluida.addEventListener("change", () => {
          if (inputConcluida.checked) estado.concluidas[chave] = true;
          else delete estado.concluidas[chave];
          salvar();
        });
        rotuloConcluida.append(inputConcluida, " Correção concluída");
        linhaPlano.append(rotuloResponsavel, rotuloPrazo, rotuloConcluida);
        item.appendChild(linhaPlano);
        const obs = document.createElement("textarea");
        obs.className = "observacao";
        obs.rows = 2;
        obs.placeholder = "Observação: o que foi encontrado e a ação corretiva combinada";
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
    checklistEl.innerHTML = `<p class="vazio">${busca.trim() ? `Nenhum item encontrado para &quot;${escapar(busca.trim())}&quot; neste filtro.` : "Nenhum item neste filtro. 🎉"}</p>`;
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
        const gravidade = GRAVIDADES[estado.gravidades[chave]] ? estado.gravidades[chave] : "moderada";
        const prazo = dataValida(estado.prazos[chave]) ? estado.prazos[chave] : "";
        naoConformes.push({
          nr: grupo.nr,
          texto,
          obs: (estado.observacoes[chave] || "").trim(),
          gravidade,
          responsavel: (estado.responsaveis[chave] || "").trim(),
          prazo,
          concluida: estado.concluidas[chave] === true,
          vencido: estado.concluidas[chave] !== true && prazoVencido(prazo),
          diasAtePrazo: diasAtePrazo(prazo),
        });
        const item = naoConformes[naoConformes.length - 1];
        item.proximo =
          !item.concluida && item.diasAtePrazo !== null && item.diasAtePrazo >= 0 && item.diasAtePrazo <= 7;
      }
    });
  });
  const total = totalItens();
  const conformes = Object.values(estado.respostas).filter((r) => r === "conforme").length;
  const pendentes = total - Object.keys(estado.respostas).length;
  const data = dataEl.value
    ? new Date(dataEl.value + "T12:00:00").toLocaleDateString("pt-BR")
    : new Date().toLocaleDateString("pt-BR");
  naoConformes.sort((a, b) => ORDEM_GRAVIDADE[a.gravidade] - ORDEM_GRAVIDADE[b.gravidade]);
  const porGravidade = { grave: 0, moderada: 0, leve: 0 };
  naoConformes.forEach((n) => porGravidade[n.gravidade]++);
  const vencidas = naoConformes.filter((n) => n.vencido).length;
  const vencemEm7Dias = naoConformes.filter((n) => n.proximo).length;
  const semPrazo = naoConformes.filter((n) => !n.prazo && !n.concluida).length;
  const concluidas = naoConformes.filter((n) => n.concluida).length;
  return { naoConformes, total, conformes, pendentes, data, porGrupo: resumoPorGrupo(), porGravidade, vencidas, vencemEm7Dias, semPrazo, concluidas };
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
    ${r.naoConformes.length ? `<p><strong>Por gravidade:</strong> ${r.porGravidade.grave} grave(s) · ${r.porGravidade.moderada} moderada(s) · ${r.porGravidade.leve} leve(s) — listadas da mais grave para a mais leve.<br><strong>Plano de ação:</strong> ${r.concluidas} correção(ões) concluída(s) · ${r.vencidas} com prazo vencido · ${r.vencemEm7Dias} vencendo nos próximos 7 dias · ${r.semPrazo} sem prazo definido.</p>` : ""}
    ${r.naoConformes.length
      ? `<ul>${r.naoConformes
          .map((n) => `<li><strong>${n.nr}</strong> [${GRAVIDADES[n.gravidade]}] — ${escapar(n.texto)}${n.responsavel ? `<br><em>Responsável:</em> ${escapar(n.responsavel)}` : ""}${n.prazo ? `<br><em>Prazo:</em> ${formatarData(n.prazo)}${n.vencido ? " <strong>(vencido)</strong>" : n.proximo ? ` <strong>(${rotuloPrazoProximo(n)})</strong>` : ""}` : ""}${n.concluida ? `<br><em>Correção concluída.</em>` : ""}${n.obs ? `<br><em>Observação:</em> ${escapar(n.obs)}` : ""}</li>`)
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
    `NÃO CONFORMIDADES (${r.naoConformes.length}) — ${r.porGravidade.grave} grave(s), ${r.porGravidade.moderada} moderada(s), ${r.porGravidade.leve} leve(s); ${r.concluidas} correção(ões) concluída(s), ${r.vencidas} com prazo vencido, ${r.vencemEm7Dias} vencendo nos próximos 7 dias, ${r.semPrazo} sem prazo definido`,
    ...(r.naoConformes.length
      ? r.naoConformes.map((n, i) => `${i + 1}. ${n.nr} [${GRAVIDADES[n.gravidade]}] — ${n.texto}${n.responsavel ? `\n   Responsável: ${n.responsavel}` : ""}${n.prazo ? `\n   Prazo: ${formatarData(n.prazo)}${n.vencido ? " (vencido)" : n.proximo ? ` (${rotuloPrazoProximo(n)})` : ""}` : ""}${n.concluida ? "\n   Correção concluída." : ""}${n.obs ? `\n   Observação: ${n.obs}` : ""}`)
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

function escaparCsv(valor) {
  const texto = String(valor ?? "");
  return /[;"\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
}

function situacaoPlano(n) {
  if (n.concluida) return "Concluída";
  if (n.vencido) return "Vencida";
  if (n.proximo) return "Vence em breve";
  return n.prazo ? "Em aberto" : "Sem prazo";
}

function montarCsvPlanoAcao(naoConformes) {
  const cabecalho = ["Norma", "Item", "Gravidade", "Responsável", "Prazo", "Situação", "Observação"];
  const linhas = naoConformes.map((n) =>
    [n.nr, n.texto, GRAVIDADES[n.gravidade] || n.gravidade, n.responsavel || "", n.prazo ? formatarData(n.prazo) : "", situacaoPlano(n), n.obs || ""]
      .map(escaparCsv)
      .join(";")
  );
  return [cabecalho.join(";"), ...linhas].join("\r\n");
}

document.getElementById("btn-csv").addEventListener("click", () => {
  const r = montarRelatorio();
  const blob = new Blob(["\uFEFF" + montarCsvPlanoAcao(r.naoConformes)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `plano-de-acao-sst-${dataEl.value || "inspecao"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  estado.respostas = {};
  estado.observacoes = {};
  estado.gravidades = {};
  estado.responsaveis = {};
  estado.prazos = {};
  estado.concluidas = {};
  filtro = "todos";
  busca = "";
  buscaEl.value = "";
  document.querySelectorAll("[data-filtro]").forEach((b) =>
    b.classList.toggle("ativo", b.dataset.filtro === "todos")
  );
  salvar();
  document.getElementById("relatorio").hidden = true;
  renderizar();
});

document.getElementById("btn-imprimir").addEventListener("click", () => window.print());

const mensagemEl = document.getElementById("mensagem");

function mostrarMensagem(texto, tipo) {
  mensagemEl.textContent = texto;
  mensagemEl.className = `mensagem ${tipo}`;
  mensagemEl.hidden = false;
}

function montarExportacao() {
  salvar();
  return {
    versao: 1,
    exportadoEm: new Date().toISOString(),
    empresa: estado.empresa || "",
    inspetor: estado.inspetor || "",
    data: estado.data || "",
    respostas: { ...estado.respostas },
    observacoes: { ...estado.observacoes },
    gravidades: { ...estado.gravidades },
    responsaveis: { ...estado.responsaveis },
    prazos: { ...estado.prazos },
    concluidas: { ...estado.concluidas },
  };
}

function validarDadosImportados(dados) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) return null;
  const respostasBrutas = dados.respostas;
  if (!respostasBrutas || typeof respostasBrutas !== "object" || Array.isArray(respostasBrutas)) return null;
  const chavesValidas = new Set();
  GRUPOS.forEach((grupo, gi) => grupo.itens.forEach((_, ii) => chavesValidas.add(`${gi}-${ii}`)));
  const respostas = {};
  let ignorados = 0;
  Object.entries(respostasBrutas).forEach(([chave, valor]) => {
    if (chavesValidas.has(chave) && Object.hasOwn(ROTULOS, valor)) respostas[chave] = valor;
    else ignorados++;
  });
  const observacoes = {};
  if (dados.observacoes && typeof dados.observacoes === "object" && !Array.isArray(dados.observacoes)) {
    Object.entries(dados.observacoes).forEach(([chave, valor]) => {
      if (chavesValidas.has(chave) && typeof valor === "string" && valor.trim()) {
        observacoes[chave] = valor.slice(0, 2000);
      }
    });
  }
  const gravidades = {};
  if (dados.gravidades && typeof dados.gravidades === "object" && !Array.isArray(dados.gravidades)) {
    Object.entries(dados.gravidades).forEach(([chave, valor]) => {
      if (chavesValidas.has(chave) && Object.hasOwn(GRAVIDADES, valor)) gravidades[chave] = valor;
    });
  }
  const responsaveis = {};
  if (dados.responsaveis && typeof dados.responsaveis === "object" && !Array.isArray(dados.responsaveis)) {
    Object.entries(dados.responsaveis).forEach(([chave, valor]) => {
      if (chavesValidas.has(chave) && typeof valor === "string" && valor.trim()) {
        responsaveis[chave] = valor.trim().slice(0, 100);
      }
    });
  }
  const prazos = {};
  if (dados.prazos && typeof dados.prazos === "object" && !Array.isArray(dados.prazos)) {
    Object.entries(dados.prazos).forEach(([chave, valor]) => {
      if (chavesValidas.has(chave) && dataValida(valor)) prazos[chave] = valor;
    });
  }
  const concluidas = {};
  if (dados.concluidas && typeof dados.concluidas === "object" && !Array.isArray(dados.concluidas)) {
    Object.entries(dados.concluidas).forEach(([chave, valor]) => {
      if (chavesValidas.has(chave) && valor === true) concluidas[chave] = true;
    });
  }
  const texto = (v) => (typeof v === "string" ? v.slice(0, 200) : "");
  let data = "";
  if (typeof dados.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dados.data)) {
    const d = new Date(dados.data + "T12:00:00");
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dados.data) data = dados.data;
  }
  return { empresa: texto(dados.empresa), inspetor: texto(dados.inspetor), data, respostas, observacoes, gravidades, responsaveis, prazos, concluidas, ignorados };
}

document.getElementById("btn-exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(montarExportacao(), null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inspecao-sst-${dataEl.value || "sem-data"}.json`;
  a.click();
  URL.revokeObjectURL(url);
  mostrarMensagem("Inspeção exportada em JSON. Guarde o arquivo para continuar depois ou em outro aparelho.", "sucesso");
});

const inputImportar = document.getElementById("input-importar");
document.getElementById("btn-importar").addEventListener("click", () => inputImportar.click());

inputImportar.addEventListener("change", async () => {
  const arquivo = inputImportar.files && inputImportar.files[0];
  inputImportar.value = "";
  if (!arquivo) return;
  let dados;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    mostrarMensagem("Arquivo inválido: não é um JSON legível. Exporte a inspeção por esta página e tente de novo.", "erro");
    return;
  }
  const limpos = validarDadosImportados(dados);
  if (!limpos) {
    mostrarMensagem("Arquivo inválido: não parece uma inspeção exportada pelo SST Checklist.", "erro");
    return;
  }
  if (Object.keys(estado.respostas).length && !confirm("Importar vai substituir as respostas atuais desta inspeção. Continuar?")) return;
  estado.respostas = limpos.respostas;
  estado.observacoes = limpos.observacoes;
  estado.gravidades = limpos.gravidades;
  estado.responsaveis = limpos.responsaveis;
  estado.prazos = limpos.prazos;
  estado.concluidas = limpos.concluidas;
  empresaEl.value = limpos.empresa;
  inspetorEl.value = limpos.inspetor;
  dataEl.value = limpos.data || new Date().toISOString().slice(0, 10);
  filtro = "todos";
  busca = "";
  buscaEl.value = "";
  document.querySelectorAll("[data-filtro]").forEach((b) =>
    b.classList.toggle("ativo", b.dataset.filtro === "todos")
  );
  salvar();
  document.getElementById("relatorio").hidden = true;
  renderizar();
  const n = Object.keys(limpos.respostas).length;
  const rotulo = n === 1 ? "resposta importada" : "respostas importadas";
  mostrarMensagem(
    `Inspeção importada: ${n} ${rotulo}${limpos.ignorados ? ` (${limpos.ignorados} item(ns) inválido(s) ignorado(s))` : ""}.`,
    "sucesso"
  );
});

buscaEl.addEventListener("input", () => {
  busca = buscaEl.value;
  renderizar();
});
empresaEl.addEventListener("input", salvar);
inspetorEl.addEventListener("input", salvar);
dataEl.addEventListener("change", salvar);

renderizar();
