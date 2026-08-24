// Referências de UI
const video = document.getElementById('video-preview');
const inputUrl = document.getElementById('yt-url');
const selectQuality = document.getElementById('video-quality');
const btnDownload = document.getElementById('btn-download');
const downloadSpinner = document.getElementById('download-spinner');
const statusMsg = document.getElementById('status-msg');
const statusIndicator = document.getElementById('status-indicator');
const timerDisplay = document.getElementById('timer-display');
const currentVideoTitle = document.getElementById('current-video-title');
const videoDurationBadge = document.getElementById('video-duration-badge');

// Timeline & Marcadores
const rangeIn = document.getElementById('range-in');
const rangeOut = document.getElementById('range-out');
const timelineHighlight = document.getElementById('timeline-highlight');
const inputTimeIn = document.getElementById('input-time-in');
const inputTimeOut = document.getElementById('input-time-out');
const cutDurationDisplay = document.getElementById('cut-duration-display');
const btnSetIn = document.getElementById('btn-set-in');
const btnSetOut = document.getElementById('btn-set-out');
const btnPreviewCut = document.getElementById('btn-preview-cut');

// Ações
const btnCut = document.getElementById('btn-cut');
const cutSpinner = document.getElementById('cut-spinner');
const btnAudio = document.getElementById('btn-audio');
const audioSpinner = document.getElementById('audio-spinner');

// Navegação & Histórico
const tabStudioBtn = document.getElementById('tab-studio-btn');
const tabHistoryBtn = document.getElementById('tab-history-btn');
const tabStudio = document.getElementById('tab-studio');
const tabHistory = document.getElementById('tab-history');
const btnOpenFolder = document.getElementById('btn-open-folder');
const historyList = document.getElementById('history-list');
const historyCounter = document.getElementById('history-counter');
const btnClearHistory = document.getElementById('btn-clear-history');

// Estado interno
let timerInterval = null;
let currentMetadata = { title: '', url: '', filePath: '' };
const HISTORY_STORAGE_KEY = 'yourk_studio_history_v1';

// Formatador de tempo (MM:SS.m)
function formatTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  const ms = Math.floor((seconds % 1) * 10);
  return `${m}:${s}.${ms}`;
}

// Controle do Cronômetro e Estados de Carregamento
function startProcessing(message, targetBtn, targetSpinner) {
  statusMsg.textContent = message;
  statusIndicator.className = 'status-dot active';

  if (targetBtn) targetBtn.disabled = true;
  if (targetSpinner) targetSpinner.classList.add('active');

  clearInterval(timerInterval);
  timerDisplay.textContent = '⏱️ 00:00.0';
  const startTime = Date.now();

  timerInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const secs = Math.floor(elapsed % 60).toString().padStart(2, '0');
    const ms = Math.floor((elapsed % 1) * 10);
    timerDisplay.textContent = `⏱️ ${mins}:${secs}.${ms}`;
  }, 100);
}

function stopProcessing(targetBtn, targetSpinner) {
  clearInterval(timerInterval);
  if (targetBtn) targetBtn.disabled = false;
  if (targetSpinner) targetSpinner.classList.remove('active');
}

// Atualização da Linha de Corte Unificada
function updateTrimmerUI() {
  if (!rangeIn || !rangeOut) return;

  const max = parseFloat(rangeIn.max) || 100;
  const inVal = parseFloat(rangeIn.value) || 0;
  const outVal = parseFloat(rangeOut.value) || 0;

  if (inputTimeIn) inputTimeIn.value = formatTime(inVal);
  if (inputTimeOut) inputTimeOut.value = formatTime(outVal);

  const duration = Math.max(0, outVal - inVal);
  if (cutDurationDisplay) cutDurationDisplay.textContent = formatTime(duration);

  if (timelineHighlight && max > 0) {
    const percentIn = (inVal / max) * 100;
    const percentOut = (outVal / max) * 100;
    timelineHighlight.style.left = `${percentIn}%`;
    timelineHighlight.style.width = `${Math.max(0, percentOut - percentIn)}%`;
  }
}

// Sincronização do Player de Vídeo com os Sliders
video.addEventListener('loadedmetadata', () => {
  const duration = video.duration;
  rangeIn.max = duration;
  rangeOut.max = duration;
  rangeIn.value = 0;
  rangeOut.value = duration;
  videoDurationBadge.textContent = formatTime(duration);
  updateTrimmerUI();
});

rangeIn.addEventListener('input', () => {
  if (parseFloat(rangeIn.value) >= parseFloat(rangeOut.value)) {
    rangeIn.value = Math.max(0, parseFloat(rangeOut.value) - 0.2);
  }
  updateTrimmerUI();
  video.currentTime = parseFloat(rangeIn.value);
});

rangeOut.addEventListener('input', () => {
  if (parseFloat(rangeOut.value) <= parseFloat(rangeIn.value)) {
    rangeOut.value = Math.min(video.duration, parseFloat(rangeIn.value) + 0.2);
  }
  updateTrimmerUI();
  video.currentTime = parseFloat(rangeOut.value);
});

btnSetIn.addEventListener('click', () => {
  if (!video.duration) return;
  const current = video.currentTime;
  if (current < parseFloat(rangeOut.value)) {
    rangeIn.value = current;
    updateTrimmerUI();
  }
});

btnSetOut.addEventListener('click', () => {
  if (!video.duration) return;
  const current = video.currentTime;
  if (current > parseFloat(rangeIn.value)) {
    rangeOut.value = current;
    updateTrimmerUI();
  }
});

btnPreviewCut.addEventListener('click', () => {
  if (!video.duration) return;
  const start = parseFloat(rangeIn.value);
  const end = parseFloat(rangeOut.value);

  video.currentTime = start;
  video.play();

  const onTimeUpdate = () => {
    if (video.currentTime >= end) {
      video.pause();
      video.removeEventListener('timeupdate', onTimeUpdate);
    }
  };
  video.addEventListener('timeupdate', onTimeUpdate);
});

// Ação de Download com Validação Prévia Estrita
btnDownload.addEventListener('click', () => {
  const url = inputUrl.value.trim();
  const quality = selectQuality.value;

  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
    statusIndicator.className = 'status-dot error';
    statusMsg.textContent = 'Insira uma URL válida iniciando com http:// ou https://';
    return;
  }

  const qualityLabel = selectQuality.options[selectQuality.selectedIndex].text;
  startProcessing(`Baixando em ${qualityLabel}...`, btnDownload, downloadSpinner);
  window.electronAPI.downloadVideo({ url, quality });
});

// Ações de Corte e Áudio
btnCut.addEventListener('click', () => {
  if (!video.src) return;
  startProcessing('Processando corte com FFmpeg...', btnCut, cutSpinner);
  window.electronAPI.cutVideo({
    startTime: rangeIn.value,
    endTime: rangeOut.value,
    title: currentMetadata.title
  });
});

btnAudio.addEventListener('click', () => {
  if (!video.src) return;
  startProcessing('Extraindo áudio MP3...', btnAudio, audioSpinner);
  window.electronAPI.extractAudio({
    title: currentMetadata.title
  });
});

// Gerenciador de Histórico (LocalStorage)
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function addToHistory(item) {
  const history = getHistory();
  const newItem = {
    id: Date.now(),
    date: new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    ...item
  };
  history.unshift(newItem);
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function deleteHistoryItem(id) {
  let history = getHistory();
  history = history.filter(item => item.id !== id);
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  historyCounter.textContent = history.length;

  if (history.length === 0) {
    historyList.innerHTML = '<div class="empty-history">Nenhum item salvo no histórico ainda.</div>';
    return;
  }

  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <div class="history-info">
        <div class="history-title" title="${item.title}">${item.title}</div>
        <div class="history-meta">
          <span class="history-tag">${item.type}</span>
          <span>📅 ${item.date}</span>
          ${item.url ? `<a href="#" onclick="navigator.clipboard.writeText('${item.url}'); alert('Link copiado!');" style="color: #38bdf8; text-decoration: none;">🔗 Copiar Link</a>` : ''}
        </div>
      </div>
      <div class="history-actions">
        <button class="btn-sm" onclick="window.electronAPI.openFile('${item.filePath.replace(/\\/g, '\\\\')}')">▶ Abrir</button>
        <button class="btn-sm btn-ghost" onclick="window.electronAPI.showInFolder('${item.filePath.replace(/\\/g, '\\\\')}')">📂 Ver</button>
        <button class="btn-sm btn-danger" onclick="deleteHistoryItem(${item.id})">✕</button>
      </div>
    </div>
  `).join('');
}

btnClearHistory.addEventListener('click', () => {
  if (confirm('Deseja limpar todo o histórico? Os arquivos locais na pasta não serão apagados.')) {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    renderHistory();
  }
});

btnOpenFolder.addEventListener('click', () => {
  window.electronAPI.openOutputFolder();
});

// Callbacks IPC
window.electronAPI.onDownloadComplete((data) => {
  stopProcessing(btnDownload, downloadSpinner);
  statusIndicator.className = 'status-dot active';
  statusMsg.textContent = 'Vídeo pronto para reprodução e corte!';

  currentMetadata = {
    title: data.title,
    url: data.url,
    filePath: data.filePath
  };

  currentVideoTitle.textContent = data.title;
  video.src = `file://${data.filePath}?t=${Date.now()}`;
  video.play();

  addToHistory({
    title: data.title,
    url: data.url,
    filePath: data.filePath,
    type: `Download (${data.quality || '1080'}p)`
  });
});

window.electronAPI.onCutComplete((data) => {
  stopProcessing(btnCut, cutSpinner);
  statusIndicator.className = 'status-dot active';
  statusMsg.textContent = 'Corte salvo com sucesso!';

  addToHistory({
    title: data.title,
    url: currentMetadata.url,
    filePath: data.filePath,
    type: 'Corte MP4'
  });
});

window.electronAPI.onAudioComplete((data) => {
  stopProcessing(btnAudio, audioSpinner);
  statusIndicator.className = 'status-dot active';
  statusMsg.textContent = 'Áudio MP3 extraído com sucesso!';

  addToHistory({
    title: data.title,
    url: currentMetadata.url,
    filePath: data.filePath,
    type: 'Áudio MP3'
  });
});

window.electronAPI.onDownloadError((errMsg) => {
  stopProcessing(btnDownload, downloadSpinner);
  stopProcessing(btnCut, cutSpinner);
  stopProcessing(btnAudio, audioSpinner);

  statusIndicator.className = 'status-dot error';
  statusMsg.textContent = errMsg;
});

// Alternância de Abas
tabStudioBtn.addEventListener('click', () => {
  tabStudioBtn.classList.add('active');
  tabHistoryBtn.classList.remove('active');
  tabStudio.classList.add('active');
  tabHistory.classList.remove('active');
});

tabHistoryBtn.addEventListener('click', () => {
  tabHistoryBtn.classList.add('active');
  tabStudioBtn.classList.remove('active');
  tabHistory.classList.add('active');
  tabStudio.classList.remove('active');
  renderHistory();
});

// Inicialização
renderHistory();