const video = document.getElementById('video-preview');
const btnDownload = document.getElementById('btn-download');
const inputUrl = document.getElementById('yt-url');
const statusMsg = document.getElementById('status-msg');
const timerDisplay = document.getElementById('timer-display');

const rangeIn = document.getElementById('range-in');
const rangeOut = document.getElementById('range-out');
const valIn = document.getElementById('val-in');
const valOut = document.getElementById('val-out');

let timerInterval = null;
let startTime = 0;

// ⏱️ Função do Cronômetro
function startTimer() {
  let seconds = 0;
  timerDisplay.textContent = "⏱️ 00:00.0";
  clearInterval(timerInterval);
  
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const secs = Math.floor(elapsed % 60).toString().padStart(2, '0');
    const ms = Math.floor((elapsed % 1) * 10);
    timerDisplay.textContent = `⏱️ ${mins}:${secs}.${ms}`;
  }, 100);
}

function stopTimer() {
  clearInterval(timerInterval);
}

// Formatador de segundos para MM:SS
function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// Quando o vídeo carrega, ajusta os sliders de corte
video.addEventListener('loadedmetadata', () => {
  rangeIn.max = video.duration;
  rangeOut.max = video.duration;
  rangeIn.value = 0;
  rangeOut.value = video.duration;
  
  valIn.textContent = formatTime(0);
  valOut.textContent = formatTime(video.duration);
});

// Sincroniza Sliders de Corte
rangeIn.addEventListener('input', () => {
  if (parseFloat(rangeIn.value) >= parseFloat(rangeOut.value)) {
    rangeIn.value = rangeOut.value - 0.5;
  }
  valIn.textContent = formatTime(rangeIn.value);
  video.currentTime = rangeIn.value; // Pula preview para o corte
});

rangeOut.addEventListener('input', () => {
  if (parseFloat(rangeOut.value) <= parseFloat(rangeIn.value)) {
    rangeOut.value = parseFloat(rangeIn.value) + 0.5;
  }
  valOut.textContent = formatTime(rangeOut.value);
  video.currentTime = rangeOut.value;
});

// Ação de Download
btnDownload.addEventListener('click', () => {
  const url = inputUrl.value.trim();
  if (!url) return alert('Insira a URL do vídeo!');

  statusMsg.textContent = 'Baixando vídeo...';
  btnDownload.disabled = true;
  startTimer();

  window.electronAPI.downloadVideo(url);
});

// Ação de Cortar Vídeo
document.getElementById('btn-cut').addEventListener('click', () => {
  statusMsg.textContent = 'Processando corte...';
  startTimer();
  window.electronAPI.cutVideo({
    startTime: rangeIn.value,
    endTime: rangeOut.value
  });
});

// Ação de Extrair Áudio
document.getElementById('btn-audio').addEventListener('click', () => {
  statusMsg.textContent = 'Extraindo áudio MP3...';
  startTimer();
  window.electronAPI.extractAudio();
});

// Retornos do Backend
window.electronAPI.onDownloadComplete((filePath) => {
  stopTimer();
  statusMsg.textContent = 'Concluído com sucesso!';
  btnDownload.disabled = false;
  video.src = `file://${filePath}?t=${Date.now()}`;
  video.play();
});

window.electronAPI.onDownloadError((errMsg) => {
  stopTimer();
  statusMsg.textContent = errMsg;
  btnDownload.disabled = false;
});