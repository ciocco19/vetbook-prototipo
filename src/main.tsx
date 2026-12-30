import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import {App} from './App';
import {erros} from './conteudo';
import './ui.css';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {erros.length ? (
      <main className="file-card">
        <h1>Erro no arquivo de conteúdo</h1>
        <p>Corrija <code>src/conteudo/catalogo.json</code>:</p>
        <ul>{erros.map(erro => <li key={erro}>{erro}</li>)}</ul>
      </main>
    ) : (
      <HashRouter>
        <App />
      </HashRouter>
    )}
  </StrictMode>
);

// Só no build: guarda os arquivos para abrir sem internet depois da primeira visita.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    // Os arquivos desta primeira visita foram baixados antes de o service worker assumir:
    // guarda-os agora (mesmo nome de cache usado em public/sw.js).
    navigator.serviceWorker.ready
      .then(() => caches.open('vetbook-v1'))
      .then(cache => {
        const loaded = performance.getEntriesByType('resource').map(entry => entry.name);
        const own = loaded.filter(url => url.startsWith(location.origin) && !url.endsWith('/sw.js'));
        return cache.addAll([...new Set(own)]);
      })
      .catch(() => {});
  });
}
