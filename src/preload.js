const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  downloadVideo: (url) => ipcRenderer.send('download-video', url),
  cutVideo: (times) => ipcRenderer.send('cut-video', times),
  extractAudio: () => ipcRenderer.send('extract-audio'),
  onDownloadComplete: (callback) => ipcRenderer.on('download-complete', (_event, filePath) => callback(filePath)),
  onDownloadError: (callback) => ipcRenderer.on('download-error', (_event, error) => callback(error))
});