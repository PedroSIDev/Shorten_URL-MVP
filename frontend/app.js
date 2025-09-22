const qs = new URLSearchParams(window.location.search);
const apiFromQS = qs.get('api');

const apiBaseInput = document.getElementById('apiBase');
const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url');
const resultBox = document.getElementById('result');
const messageBox = document.getElementById('message');
const historyList = document.getElementById('history');
const clearBtn = document.getElementById('clear-history');

// Determine API base
const defaultApi = 'http://localhost:3000';
let apiBase = (apiFromQS || localStorage.getItem('apiBase') || defaultApi).replace(/\/$/, '');
apiBaseInput.value = apiBase;

apiBaseInput.addEventListener('change', () => {
  apiBase = apiBaseInput.value.replace(/\/$/, '');
  localStorage.setItem('apiBase', apiBase);
});

function setMessage(text, type = '') {
  messageBox.className = `message ${type}`.trim();
  messageBox.textContent = text || '';
}

function showResult(data) {
  const short = `${apiBase}/${data.shortUrl}`;
  resultBox.classList.remove('hidden');
  resultBox.innerHTML = `
    <div class="row">
      <span class="chip ok">Encurtado</span>
      <a href="${short}" target="_blank" rel="noopener">${short}</a>
    </div>
    <div class="row muted">
      <span class="chip">Original</span>
      <span class="grow" title="${data.originalUrl}">${data.originalUrl}</span>
    </div>
    <div class="row">
      <button id="copy-btn" type="button">Copiar link</button>
      <button id="open-btn" type="button">Abrir</button>
    </div>
  `;

  document.getElementById('copy-btn').onclick = async () => {
    try {
      await navigator.clipboard.writeText(short);
      setMessage('Link copiado!','success');
    } catch {
      setMessage('Não foi possível copiar.','error');
    }
  };
  document.getElementById('open-btn').onclick = () => window.open(short, '_blank');
}

function appendHistory(item) {
  const li = document.createElement('li');
  const short = `${apiBase}/${item.shortUrl}`;
  li.innerHTML = `
    <span class="chip">${new Date(item.createdAt).toLocaleString()}</span>
    <a class="grow" href="${short}" target="_blank" rel="noopener">${short}</a>
    <a class="muted" href="${item.originalUrl}" target="_blank" rel="noopener">origem</a>
  `;
  historyList.prepend(li);
}

function loadHistory() {
  historyList.innerHTML = '';
  const items = JSON.parse(localStorage.getItem('history') || '[]');
  items.forEach(appendHistory);
}

function addToHistory(entry) {
  const items = JSON.parse(localStorage.getItem('history') || '[]');
  const newItem = { ...entry, createdAt: Date.now() };
  items.push(newItem);
  localStorage.setItem('history', JSON.stringify(items.slice(-50))); // keep last 50
  appendHistory(newItem);
}

clearBtn.addEventListener('click', () => {
  localStorage.removeItem('history');
  loadHistory();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMessage('');
  resultBox.classList.add('hidden');

  const originalUrl = urlInput.value.trim();
  if (!originalUrl) {
    setMessage('Informe uma URL válida.','error');
    return;
  }

  const btn = document.getElementById('shorten-btn');
  btn.disabled = true; btn.textContent = 'Encurtando…';
  try {
    const res = await fetch(`${apiBase}/api/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Erro ${res.status}`);
    }
    const data = await res.json();
    showResult(data);
    addToHistory(data);
  } catch (err) {
    console.error(err);
    setMessage('Falha ao encurtar. Verifique a API base e o CORS.','error');
  } finally {
    btn.disabled = false; btn.textContent = 'Encurtar';
  }
});

// init
loadHistory();
setMessage('Pronto. Informe a URL e clique em Encurtar.');
