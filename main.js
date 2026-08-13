const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const YTDLP = require('yt-dlp-exec');

// Define caminhos
const ytDlpPathRoot = path.join(__dirname, 'yt-dlp.exe');
const ffmpegPath = path.join(__dirname, 'ffmpeg.exe');

// Se o yt-dlp.exe estiver na raiz usa ele; caso contrário deixa a biblioteca usar o da pasta bin
const ytDlpExecOption = fs.existsSync(ytDlpPathRoot) ? { execPath: ytDlpPathRoot } : {};

function createWindow() {
  const win = new BrowserWindow({
    width: 850,
    height: 780,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile('src/index.html');
}

// 1. Download do Vídeo
ipcMain.on('download-video', async (event, videoUrl) => {
  const downloadsFolder = path.join(__dirname, 'downloads');
  if (!fs.existsSync(downloadsFolder)) fs.mkdirSync(downloadsFolder, { recursive: true });

  const outputPath = path.join(downloadsFolder, 'video_temp.mp4');

  try {
    await YTDLP(
      videoUrl,
      {
        output: outputPath,
        format: 'b[ext=mp4]/best[ext=mp4]/18/mp4',
        jsRuntimes: 'node',
        extractorArgs: 'youtube:player_client=android,web',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      ytDlpExecOption
    );
    event.reply('download-complete', outputPath);
  } catch (error) {
    console.error('Erro no download:', error);
    event.reply('download-error', 'Erro ao baixar o vídeo. Verifique a URL.');
  }
});

// 2. Corte de Vídeo Seguro (FFmpeg)
ipcMain.on('cut-video', (event, { startTime, endTime }) => {
  if (!fs.existsSync(ffmpegPath)) {
    return event.reply('download-error', 'Arquivo ffmpeg.exe não encontrado na raiz do projeto!');
  }

  const inputPath = path.join(__dirname, 'downloads', 'video_temp.mp4');
  const outputPath = path.join(__dirname, 'downloads', `corte_${Date.now()}.mp4`);

  // Parâmetros otimizados para evitar lag e congelamento no frame inicial
  const args = [
    '-y',
    '-ss', startTime.toString(),
    '-to', endTime.toString(),
    '-i', inputPath,
    '-c', 'copy',
    '-avoid_negative_ts', 'make_zero',
    outputPath
  ];

  execFile(ffmpegPath, args, (error) => {
    if (error) {
      console.error('Erro no corte:', error);
      event.reply('download-error', 'Falha ao processar o corte.');
      return;
    }
    event.reply('download-complete', outputPath);
  });
});

// 3. Extração de Áudio MP3 (FFmpeg)
ipcMain.on('extract-audio', (event) => {
  if (!fs.existsSync(ffmpegPath)) {
    return event.reply('download-error', 'Arquivo ffmpeg.exe não encontrado na raiz do projeto!');
  }

  const inputPath = path.join(__dirname, 'downloads', 'video_temp.mp4');
  const outputPath = path.join(__dirname, 'downloads', `audio_${Date.now()}.mp3`);

  const args = [
    '-y',
    '-i', inputPath,
    '-vn',
    '-acodec', 'libmp3lame',
    '-q:a', '2',
    outputPath
  ];

  execFile(ffmpegPath, args, (error) => {
    if (error) {
      console.error('Erro na extração:', error);
      event.reply('download-error', 'Falha ao extrair MP3.');
      return;
    }
    event.reply('download-complete', outputPath);
  });
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});