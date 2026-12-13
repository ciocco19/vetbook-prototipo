# VetBook — Protótipo

Protótipo navegável de um app de referência em medicina veterinária (cães e gatos), feito para celular.

**Aviso:** todo o conteúdo é fictício (guias, bulário, fluxogramas e calculadoras são exemplos de demonstração). Não é para uso clínico.

## O que tem nesta versão

- Navegação mobile: Início, Calculadoras, Mais e busca global
- Busca que aceita termos sem acento ("hidratacao" encontra "Hidratação")
- Filtro por espécie (cães/gatos) e navegação por categorias
- Guias de exemplo com busca interna, favoritos e notas por sessão
- Bulario fictício com chips BULA
- Fluxograma clicável de exemplo
- Duas simulações de calculadora (taxa de infusão e déficit de desidratação) com exemplos fechados — não aceitam valores livres nem geram prescrições

## Estrutura

- `src/App.tsx` — aplicação (React + TypeScript, rotas e telas)
- `src/style.css` — estilos
- `src/motif.png` — arte do cabeçalho

## Próximos passos (fora deste protótipo)

- Revisão de fontes e unidades das fórmulas por veterinário(a)
- Conteúdo clínico original, revisado
- Banco local e app instalável
