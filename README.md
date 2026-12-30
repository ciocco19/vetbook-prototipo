# VetBook — Protótipo

Protótipo navegável de um app de referência em medicina veterinária (cães e gatos), feito para celular.

**Aviso:** todo o conteúdo é fictício (guias, bulário, fluxogramas e calculadoras são exemplos de demonstração). Não é para uso clínico.

## O que tem nesta versão

- Navegação mobile: Início, Calculadoras, Mais e busca global
- Busca que aceita termos sem acento ("hidratacao" encontra "Hidratação")
- Filtro por espécie (cães/gatos) e navegação por categorias
- Guias de exemplo com busca interna, favoritos, avaliação e notas guardados no próprio aparelho (sem conta nem servidor), com opção de apagar tudo
- Instalável na tela inicial do celular e abre sem internet depois da primeira visita
- Bulario fictício com chips BULA
- Fluxograma clicável de exemplo
- Duas simulações de calculadora (taxa de infusão e déficit de desidratação) com exemplos fechados — não aceitam valores livres nem geram prescrições

## Como rodar

Precisa de Node 20 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a versão estática em dist/
npm run preview  # serve o build localmente
```

O build é estático e usa caminhos relativos e rotas com `#`, então a pasta `dist/` pode ser publicada em qualquer hospedagem de arquivos (Vercel, GitHub Pages etc.) sem configuração de servidor.

A instalação e o modo sem internet só funcionam no build servido por HTTPS (ou em `localhost`); em `npm run dev` o service worker fica desligado.

## Estrutura

- `index.html` — página de entrada
- `src/main.tsx` — inicialização e roteador
- `src/App.tsx` — aplicação (React + TypeScript, rotas e telas)
- `src/ui.tsx` e `src/ui.css` — componentes de base (cartão, cabeçalho, botão, aviso)
- `src/conteudo/catalogo.json` — base de conteúdo versionada (áreas, guias e bulário)
- `src/conteudo/index.ts` — tipos e conferência do formato do catálogo
- `src/storage.ts` — gravação de favoritos, notas, avaliações e recentes no `localStorage`
- `public/` — manifesto de instalação, ícones e service worker (`sw.js`) do modo sem internet
- `src/style.css` — estilos das telas
- `src/motif.png` — arte do cabeçalho

## Como editar o conteúdo

Guias, áreas e bulário ficam em `src/conteudo/catalogo.json`, separados do código das telas.

- Cada guia tem `id`, `titulo`, `especie` (`Todas`, `Cães` ou `Gatos`), `area` (uma das listadas em `areas`), `termos` de busca e suas `secoes` (`titulo` e `texto`). `bulaRelacionada` é opcional e aponta para o `id` de um item do bulário.
- Cada item do bulário tem `id`, `titulo`, `resumo` e `secoes`.
- Ao mudar o conteúdo, suba `versao` e `atualizadoEm`. `revisao` registra a situação e quem revisou; hoje está como fictício, sem revisor.
- Se o arquivo tiver um erro de formato (id repetido, área inexistente, seção sem texto), o app abre uma tela listando o que corrigir em vez das telas normais.

As calculadoras e o fluxograma continuam no código (`src/App.tsx`).

## Próximos passos (fora deste protótipo)

- Revisão de fontes e unidades das fórmulas por veterinário(a)
- Conteúdo clínico original, revisado
- Sincronização entre aparelhos e app nativo
