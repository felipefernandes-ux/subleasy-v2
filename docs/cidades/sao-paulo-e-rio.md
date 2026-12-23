# Páginas de cidade: São Paulo e Rio de Janeiro

URLs: `/consultorios/sao-paulo-sp` e `/consultorios/rio-de-janeiro-rj`. Mesmo modelo de Santo André (`santo-andre/seo.md`).

## Por que estas cidades (23/12/2026)

- São Paulo: 9 anúncios no ar, a cidade com mais anúncios. Rio de Janeiro: 6. A regra é ter pelo menos 3.
- São Paulo teve 97 visualizações de anúncio e nenhum clique no WhatsApp até 23/12. A página também serve para testar isso.
- São o destino previsto dos anúncios do Google Ads (R$ 500 por mês, a partir de janeiro de 2027).

## Volume (Planejador do Google, média mensal, busca feita dentro da cidade)

| Busca | São Paulo | Rio |
|---|---|---|
| aluguel consultorio | 90 | 30 |
| aluguel de consultorio | 70 | 40 |
| consultório para alugar | 70 | 10 |
| coworking saúde | 70 | 10 |
| alugar consultório por hora | 30 | 10 |
| sublocação de consultório | 10 | 50 |

O Planejador agrupa variações, então não some as linhas.

## Textos para conferir

- Bairros em `src/lib/city-pages.ts`: só estações, vias e zona da cidade. Bairro novo com sala só aparece na seção depois de entrar na lista.
- Rio usa artigo ("no Rio de Janeiro"), pelo campo `article`.

## Arte

`arte-cidades.py` gera as duas: `python3 arte-cidades.py sao-paulo sao-paulo/arte.png` e depois `cwebp -q 88`. O PNG também vai para `public/cidades` (imagem de compartilhamento).
