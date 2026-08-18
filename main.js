const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

// Resolução dinâmica de caminhos (Desenvolvimento vs .exe Instalado)
const getResourcePath = (fileName) => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, fileName);
  }
  return path.join(__dirname, fileName);
};

const ytDlpPath = getResourcePath('yt-dlp.exe');
const ffmpegPath = getResourcePath('ffmpeg.exe');

// Pasta segura de saída (Downloads do Windows)
function getOutputDir() {
  const userDownloads = app.getPath('downloads');
  const appFolder = path.join(userDownloads, 'YourkStudio');
  if (!fs.existsSync(appFolder)) {
    fs.mkdirSync(appFolder, { recursive: true });
  }
  return appFolder;
}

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

// 1. Download direto chamando o yt-dlp.exe da raiz
ipcMain.on('download-video', (event, videoUrl) => {
  const outputFolder = getOutputDir();
  const outputPath = path.join(outputFolder, 'video_temp.mp4');

  const args = [
    videoUrl,
    '-o', outputPath,
    '-f', 'b[ext=mp4]/best[ext=mp4]/18/mp4',
    '--js-runtimes', 'node',
    '--extractor-args', 'youtube:player_client=android,web',
    '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  ];

  execFile(ytDlpPath, args, (error) => {
    if (error) {
      console.error('Erro no download:', error);
      event.reply('download-error', 'Erro ao baixar o vídeo. Verifique a URL ou sua conexão.');
      return;
    }
    event.reply('download-complete', outputPath);
  });
});

// 2. Corte de Vídeo via FFmpeg da raiz
ipcMain.on('cut-video', (event, { startTime, endTime }) => {
  const outputFolder = getOutputDir();
  const inputPath = path.join(outputFolder, 'video_temp.mp4');
  const outputPath = path.join(outputFolder, `corte_${Date.now()}.mp4`);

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

// 3. Extração de MP3 via FFmpeg da raiz
ipcMain.on('extract-audio', (event) => {
  const outputFolder = getOutputDir();
  const inputPath = path.join(outputFolder, 'video_temp.mp4');
  const outputPath = path.join(outputFolder, `audio_${Date.now()}.mp3`);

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