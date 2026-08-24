const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

// Resolução dinâmica de caminhos (Modo Dev vs Instalado .exe)
const getResourcePath = (fileName) => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, fileName);
  }
  return path.join(__dirname, fileName);
};

const ytDlpPath = getResourcePath('yt-dlp.exe');
const ffmpegPath = getResourcePath('ffmpeg.exe');

// Pasta segura de saída do usuário (Downloads/YourkStudio)
function getOutputDir() {
  const userDownloads = app.getPath('downloads');
  const appFolder = path.join(userDownloads, 'YourkStudio');
  if (!fs.existsSync(appFolder)) {
    fs.mkdirSync(appFolder, { recursive: true });
  }
  return appFolder;
}

function createWindow() {
  const iconPath = path.join(__dirname, 'src', 'assets', 'icon.png');

  const win = new BrowserWindow({
    title: 'Yourk Studio',
    width: 960,
    height: 840,
    minWidth: 800,
    minHeight: 700,
    resizable: true,
    backgroundColor: '#0b1120',
    icon: iconPath, // Ícone da janela e barra de tarefas
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile('src/index.html');
}

// Ações do Explorer do Windows
ipcMain.handle('open-output-folder', async () => {
  const folder = getOutputDir();
  await shell.openPath(folder);
});

ipcMain.handle('open-file', async (_event, filePath) => {
  if (fs.existsSync(filePath)) {
    await shell.openPath(filePath);
  }
});

ipcMain.handle('show-in-folder', async (_event, filePath) => {
  if (fs.existsSync(filePath)) {
    shell.showItemInFolder(filePath);
  }
});

// 1. Download de Vídeo com Seletor de Resolução e Título
ipcMain.on('download-video', (event, payload) => {
  const videoUrl = typeof payload === 'string' ? payload : payload.url;
  const quality = payload.quality || '1080';

  const outputFolder = getOutputDir();
  const outputPath = path.join(outputFolder, 'video_temp.mp4');

  // Mapeamento dinâmico de formato
  let formatRule = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/b/mp4';

  if (quality === '1080') {
    formatRule = 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best[height<=1080]/mp4';
  } else if (quality === '720') {
    formatRule = 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]/mp4';
  } else if (quality === '480') {
    formatRule = 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best[height<=480]/mp4';
  } else if (quality === '360') {
    formatRule = 'bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360][ext=mp4]/best[height<=360]/mp4';
  }

  const args = [
    videoUrl,
    '-o', outputPath,
    '-f', formatRule,
    '--ffmpeg-location', ffmpegPath,
    '--print', 'after_move:title',
    '--no-playlist',
    '--js-runtimes', 'node',
    '--extractor-args', 'youtube:player_client=android,web',
    '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  ];

  execFile(ytDlpPath, args, (error, stdout) => {
    if (error) {
      console.error('Erro no download:', error);
      event.reply('download-error', 'Erro ao baixar o vídeo na resolução selecionada. Verifique a URL.');
      return;
    }

    const title = stdout ? stdout.trim().split('\n')[0] : 'Vídeo Baixado';
    event.reply('download-complete', {
      filePath: outputPath,
      title: title,
      url: videoUrl,
      quality: quality
    });
  });
});

// 2. Corte de Vídeo (FFmpeg)
ipcMain.on('cut-video', (event, { startTime, endTime, title }) => {
  const outputFolder = getOutputDir();
  const inputPath = path.join(outputFolder, 'video_temp.mp4');
  const filename = `corte_${Date.now()}.mp4`;
  const outputPath = path.join(outputFolder, filename);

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
    event.reply('cut-complete', {
      filePath: outputPath,
      title: `Corte: ${title || 'Trecho de Vídeo'}`
    });
  });
});

// 3. Extração de Áudio MP3 (FFmpeg)
ipcMain.on('extract-audio', (event, { title }) => {
  const outputFolder = getOutputDir();
  const inputPath = path.join(outputFolder, 'video_temp.mp4');
  const filename = `audio_${Date.now()}.mp3`;
  const outputPath = path.join(outputFolder, filename);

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
      event.reply('download-error', 'Falha ao extrair áudio MP3.');
      return;
    }
    event.reply('audio-complete', {
      filePath: outputPath,
      title: `Áudio: ${title || 'Trilha Sonora'}`
    });
  });
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});