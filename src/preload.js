const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  downloadVideo: (params) => ipcRenderer.send('download-video', params),
  cutVideo: (params) => ipcRenderer.send('cut-video', params),
  extractAudio: (params) => ipcRenderer.send('extract-audio', params),

  openOutputFolder: () => ipcRenderer.invoke('open-output-folder'),
  openFile: (filePath) => ipcRenderer.invoke('open-file', filePath),
  showInFolder: (filePath) => ipcRenderer.invoke('show-in-folder', filePath),

  onDownloadComplete: (callback) => ipcRenderer.on('download-complete', (_event, data) => callback(data)),
  onCutComplete: (callback) => ipcRenderer.on('cut-complete', (_event, data) => callback(data)),
  onAudioComplete: (callback) => ipcRenderer.on('audio-complete', (_event, data) => callback(data)),
  onDownloadError: (callback) => ipcRenderer.on('download-error', (_event, error) => callback(error))
});