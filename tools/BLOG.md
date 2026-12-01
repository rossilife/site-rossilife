# Blog da Rossi Life — regras e pauta

Guia para escrever e publicar os posts do blog (rossilife.com.br/blog/).
Quem escreve: Claude, em nome de Matheus Ramos Rossi. Assinatura: "Por Matheus Ramos Rossi".

## Como publicar
1. Criar `blog/_posts/AAAA-MM-DD-slug.md` com o cabeçalho (title, description, date, category).
2. Rodar `python3 tools/build_blog.py` (gera as páginas, a lista, o sitemap e os 3 cards da home).
3. Commit e push na branch `main`. A Hostinger publica sozinha.
Posts com data futura ficam guardados e só entram quando a data chegar (rodar o build de novo no dia).

## Regras obrigatórias (seguros + regras da franqueadora)
- **Nunca citar a Prudential**, nomes de produtos, tabelas, preços, comissões ou condições específicas de apólice. Conteúdo é educativo e genérico.
- **Nunca prometer** valor de indenização, aprovação de sinistro, rentabilidade, economia ou "cobertura garantida".
- **Seguro de vida NÃO cobre despesas médicas/hospitalares.** Nunca dizer isso. Isso é papel do plano de saúde.
- Coberturas que podem ser citadas de forma genérica: doença grave, invalidez, fraturas, cirurgia, renda por internação, morte. Sempre com "pode incluir", "em situações como", nunca como garantia.
- Não usar o termo "Life Planner" no texto do post. Se for inevitável, escrever "Corretora Franqueada Life Planner" e garantir o rodapé de marca (já está no template).
- Não usar jargão interno (OI, FF, PC, TA, OT, Infocliente).
- Não postar dados de clientes, casos reais identificáveis, nem números de mercado sem fonte confiável. Na dúvida, não usar números.
- Plano de saúde: falar de análise e comparação; nunca prometer redução de valor.
- Fechar todo post com o aviso em itálico: *Este conteúdo é educativo. As coberturas, condições e valores dependem de cada plano e são apresentados na conversa de planejamento.*

## Estilo
- Português do Brasil, tom próximo, claro e elegante. Frases curtas. Sem jargão técnico.
- 600 a 900 palavras. Título com até 65 caracteres. Description com 140 a 160 caracteres.
- Estrutura: abertura com uma situação do dia a dia → 3 a 5 seções com `##` → fechamento com convite para o simulador ou para uma conversa sem compromisso.
- No máximo uma citação em destaque (`>`), escrita por nós.
- Categorias: Proteção em vida · Autônomos e empresários · Família · Planejamento financeiro · Empresas e sócios · Plano de saúde · Mitos e verdades.

## Pauta (seguir em ordem, sem repetir; marcar [x] o que já saiu)
- [x] Seguro de vida não é só para quem morre (Proteção em vida)
- [ ] Autônomo: se você parar, sua renda para junto? (Autônomos e empresários)
- [ ] Reserva de emergência ou seguro? Por que um não substitui o outro (Planejamento financeiro)
- [ ] 5 mitos sobre seguro de vida que ainda atrapalham muita família (Mitos e verdades)
- [ ] Sócio faleceu. E agora? O que acontece com a empresa (Empresas e sócios)
- [ ] Plano de saúde e seguro de vida: qual a diferença e por que ter os dois (Plano de saúde)
- [ ] Quanto de proteção a minha família precisa? Um jeito simples de calcular (Planejamento financeiro)
- [ ] Personal trainers e profissionais do corpo: como proteger a renda (Autônomos e empresários)
- [ ] Recém-casados: as conversas financeiras que valem a pena ter cedo (Família)
- [ ] Filhos chegando: o que muda no planejamento de proteção (Família)
- [ ] Financiamento imobiliário: quem paga se você não puder pagar? (Planejamento financeiro)
- [ ] Doença grave: o impacto financeiro que vem junto com o diagnóstico (Proteção em vida)
- [ ] Profissional liberal: médico, advogado, dentista e a renda que depende de você (Autônomos e empresários)
- [ ] Seguro de vida é caro? O que realmente define o valor (Mitos e verdades)
- [ ] Check-up financeiro: 6 perguntas para fazer uma vez por ano (Planejamento financeiro)
- [ ] Empresa familiar: como proteger o negócio da próxima geração (Empresas e sócios)
- [ ] O que acontece com a renda da casa numa internação longa (Proteção em vida)
- [ ] Planejamento financeiro aos 30: o que priorizar (Planejamento financeiro)
- [ ] Planejamento financeiro aos 40 e 50: proteger o que já foi construído (Planejamento financeiro)
- [ ] Por que a melhor hora de contratar proteção é quando você está bem (Mitos e verdades)
Quando a pauta acabar, criar novos temas nas mesmas categorias, sem repetir assuntos.
