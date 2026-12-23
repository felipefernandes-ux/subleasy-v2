# SEO para quem procura sala: anúncios e páginas por profissão (23/12/2026)

## Páginas por profissão (`src/lib/profession-pages.ts`)

| Página | Buscas (Brasil, média mensal, Planejador do Google) |
|---|---|
| `/sala-de-estetica-para-alugar` | sala de estetica para alugar 320, sala estetica para alugar 90 |
| `/consultorio-medico-para-alugar` | aluguel consultorio medico 170, consultório médico para alugar 110 |
| `/sala-para-psicologo` | sala para atendimento psicológico 70, sala para psicólogo 50, aluguel consultorio psicologia 50 |

- Salas, preços e cidades saem dos anúncios no ar. Sem sala do tipo, a página sai do índice.
- "Outras salas que citam": salas de outro tipo cujo texto menciona a profissão (`mention`).
- `/espacos?tipo=X` aponta o canonical para a página. Cidade com tipo continua na busca (`/espacos?local=X&tipo=Y`) e entra no sitemap com 3 salas ou mais.

## Título dos anúncios para o Google e as IAs

`listingSeoTitle` monta o título a partir de tipo, preço, cobrança, bairro e cidade. O título do anunciante continua no H1 e no compartilhamento. Vale para anúncios novos.

## Como medir

Cliques no WhatsApp e visualizações por anúncio (`listing_events`) e origem dos contatos (`contact_attribution`). No Search Console, impressões e posição de cada página.
