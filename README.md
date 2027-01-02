# SST Checklist

Checklist interativo de inspeção de **Segurança e Saúde do Trabalho (SST)** baseado nas Normas Regulamentadoras brasileiras.

🔗 **Demo ao vivo:** https://gabrielkott.github.io/sst-checklist/

## Funcionalidades

- Inspeção organizada por norma: **NR-1, NR-6, NR-12, NR-17, NR-23, NR-24 e NR-35** (28 itens)
- Cada item pode ser marcado como **Conforme**, **Não conforme** ou **N/A**
- **Observação e gravidade por não conformidade**: ao marcar um item como não conforme, aparecem campos para registrar o que foi encontrado, classificar a **gravidade (leve, moderada ou grave)** e montar o **plano de ação com responsável, prazo de correção e marcação de correção concluída**; o relatório conta as não conformidades por gravidade, lista da mais grave para a mais leve, conta as **correções concluídas** e sinaliza **prazos vencidos** (correção concluída não conta como vencida), os que **vencem nos próximos 7 dias** (com o rótulo "vence hoje/amanhã/em N dias" no relatório e situação "Vence em breve" no CSV) e itens sem prazo definido
- **Filtro rápido e busca**: ver só os itens pendentes ou só as não conformidades e **buscar por texto** (item, norma ou tema, sem diferenciar maiúsculas nem acentos, combinável com o filtro) durante a inspeção
- Barra de progresso de conformidade em tempo real e campo de data da inspeção
- Respostas e observações salvas automaticamente no navegador (localStorage)
- **Exportar/importar a inspeção em JSON**: backup das respostas, observações, gravidades, responsáveis, prazos e correções concluídas para continuar em outro aparelho ou guardar o registro da inspeção; a importação valida o arquivo, ignora itens inválidos e pede confirmação antes de substituir as respostas atuais
- **Relatório de inspeção** com resumo por norma (conformes, não conformes, N/A e pendentes), lista de não conformidades com observações, pronto para imprimir/salvar em PDF, **baixar em texto (.txt)** ou exportar o **plano de ação em CSV** (norma, item, gravidade, responsável, prazo, situação e observação, pronto para planilha)
- Na impressão, cada item mostra o seu status (Conforme, Não conforme, N/A ou Pendente)

## Tecnologias

- HTML5, CSS3 e JavaScript puro (sem frameworks)
- Tema claro e profissional, responsivo e com estilos de impressão

## Como usar

Abra a [demo](https://gabrielkott.github.io/sst-checklist/), preencha o local, o inspetor e a data, marque os itens durante a inspeção (anote as observações nas não conformidades) e gere o relatório ao final. Para pausar e continuar depois (ou em outro aparelho), exporte a inspeção em JSON e importe o arquivo quando voltar.

## Autor

**Gabriel Kott** — Técnico em Segurança do Trabalho (CPET) e estudante de Sistemas de Informação na FIAP.
[Portfólio](https://gabrielkott.github.io) · [LinkedIn](https://www.linkedin.com/in/gabriel-kott-3494342ab)
