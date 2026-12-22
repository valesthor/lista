# Lista

Aplicação web estática (PWA) para compras de mercado, estoque e histórico de preços.

## Arquivos
- `index.html` — Estrutura e modais
- `styles.css` — Design tokens (claro/escuro)
- `app.js` — Lógica, IndexedDB, gráficos SVG e fluxos em etapas
- `manifest.json` — Configuração PWA (iOS e Android)
- `sw.js` — Service Worker offline (cache-first)
- `favicon.svg`, `icon-192.svg`, `icon-512.svg`, `apple-touch-icon.png` — Ícones

## Publicar no GitHub Pages
1. Suba todos os arquivos na raiz de um repositório no GitHub.
2. Em **Settings → Pages**, selecione **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Acesse a URL gerada e instale pelo menu do navegador (**Adicionar à Tela de Início**).
