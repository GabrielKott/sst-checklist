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
];

const estado = JSON.parse(localStorage.getItem("sst-checklist") || "{}");
estado.respostas = estado.respostas || {};

const checklistEl = document.getElementById("checklist");
const barraFill = document.getElementById("barra-fill");
const progressoTexto = document.getElementById("progresso-texto");
const empresaEl = document.getElementById("empresa");
const inspetorEl = document.getElementById("inspetor");

empresaEl.value = estado.empresa || "";
inspetorEl.value = estado.inspetor || "";

function salvar() {
  estado.empresa = empresaEl.value;
  estado.inspetor = inspetorEl.value;
  localStorage.setItem("sst-checklist", JSON.stringify(estado));
}

function totalItens() {
  return GRUPOS.reduce((soma, g) => soma + g.itens.length, 0);
}

function atualizarProgresso() {
  const respostas = Object.values(estado.respostas);
  const conformes = respostas.filter((r) => r === "conforme").length;
  const respondidos = respostas.length;
  const total = totalItens();
  const pct = total ? Math.round((conformes / total) * 100) : 0;
  barraFill.style.width = pct + "%";
  progressoTexto.textContent = `${conformes} de ${total} itens conformes · ${respondidos} respondidos (${pct}%)`;
}

function renderizar() {
  checklistEl.innerHTML = "";
  GRUPOS.forEach((grupo, gi) => {
    const secao = document.createElement("div");
    secao.className = "grupo";
    secao.innerHTML = `<h2>${grupo.nr}</h2><p class="nr-desc">${grupo.titulo}</p>`;
    grupo.itens.forEach((texto, ii) => {
      const chave = `${gi}-${ii}`;
      const item = document.createElement("div");
      item.className = "item";
      const p = document.createElement("p");
      p.textContent = texto;
      const opcoes = document.createElement("div");
      opcoes.className = "opcoes";
      [
        ["conforme", "Conforme"],
        ["nao", "Não conforme"],
        ["na", "N/A"],
      ].forEach(([valor, rotulo]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = rotulo;
        if (estado.respostas[chave] === valor) btn.className = `ativo-${valor}`;
        btn.addEventListener("click", () => {
          estado.respostas[chave] = valor;
          salvar();
          renderizar();
        });
        opcoes.appendChild(btn);
      });
      item.append(p, opcoes);
      secao.appendChild(item);
    });
    checklistEl.appendChild(secao);
  });
  atualizarProgresso();
}

document.getElementById("btn-relatorio").addEventListener("click", () => {
  const naoConformes = [];
  GRUPOS.forEach((grupo, gi) => {
    grupo.itens.forEach((texto, ii) => {
      if (estado.respostas[`${gi}-${ii}`] === "nao") {
        naoConformes.push(`${grupo.nr} — ${texto}`);
      }
    });
  });
  const total = totalItens();
  const conformes = Object.values(estado.respostas).filter((r) => r === "conforme").length;
  const data = new Date().toLocaleDateString("pt-BR");
  const corpo = document.getElementById("relatorio-corpo");
  corpo.innerHTML = `
    <p><strong>Local:</strong> ${empresaEl.value || "não informado"}<br>
    <strong>Inspetor:</strong> ${inspetorEl.value || "não informado"}<br>
    <strong>Data:</strong> ${data}<br>
    <strong>Conformidade:</strong> ${conformes} de ${total} itens (${Math.round((conformes / total) * 100)}%)</p>
    <h3>Não conformidades encontradas (${naoConformes.length})</h3>
    ${naoConformes.length
      ? `<ul>${naoConformes.map((n) => `<li>${n}</li>`).join("")}</ul>`
      : "<p>Nenhuma não conformidade registrada. 🎉</p>"}`;
  document.getElementById("relatorio").hidden = false;
  document.getElementById("relatorio").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  estado.respostas = {};
  salvar();
  document.getElementById("relatorio").hidden = true;
  renderizar();
});

document.getElementById("btn-imprimir").addEventListener("click", () => window.print());

empresaEl.addEventListener("input", salvar);
inspetorEl.addEventListener("input", salvar);

renderizar();
