# ⚡ Yourk Studio

> Aplicação Desktop para download rápido de vídeos do YouTube, preview em tempo real, corte e extração de áudio.

![Electron](https://img.shields.io/badge/Electron-v28.0.0-47848F?logo=electron&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?logo=node.js&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

---

## 🚀 Funcionalidades

- 📥 **Download de Vídeos:** Baixe vídeos do YouTube em formato `.mp4` diretamente para a sua máquina.
- ⏱️ **Cronômetro Integrado:** Acompanhamento de tempo de transferência e renderização em tempo real com precisão de milissegundos.
- 🎬 **Player de Preview:** Visualização instantânea do vídeo baixado.
- ✂️ **Corte Preciso (Timeline):** Sliders interativos para definir os pontos de início (*In*) e fim (*Out*) com processamento via FFmpeg.
- 🎵 **Extração de Áudio MP3:** Converta e remova a trilha sonora do vídeo gerando um arquivo `.mp3` independente.
- 🌙 **Interface Dark Mode:** UI moderna desenvolvida em CSS responsivo e JS Vanilla leve.

---

## 🛠️ Tecnologias Utilizadas

- **[Electron](https://www.electronjs.org/)** — Framework desktop nativo.
- **[HTML5 / CSS3 / JavaScript Vanilla]** — Frontend rápido e sem dependências pesadas de frameworks.
- **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** — Motor de extração e download de vídeos do YouTube.
- **[FFmpeg](https://ffmpeg.org/)** — Processamento, corte sem reencodificação e extração de áudio.

---

## 📂 Arquitetura do Projeto

Yourk/
├── downloads/        # Diretório local onde os arquivos gerados são salvos
├── node_modules/     # Dependências do Node.js
├── src/
│   ├── index.html    # Estrutura visual da aplicação
│   ├── styles.css    # Estilização Dark Mode
│   ├── renderer.js   # Lógica do frontend (sliders, timeline e cronômetro)
│   └── preload.js    # Ponte de comunicação IPC (segurança ContextIsolation)
├── ffmpeg.exe        # Binário executável do FFmpeg
├── yt-dlp.exe        # Binário executável do yt-dlp
├── main.js           # Processo Principal do Electron (Backend)
└── package.json      # Dependências e scripts de build

---

## 🔧 Como Executar Localmente

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **Git**

### Passo a Passo

1. **Clonar o repositório:**
   git clone [https://github.com/SEU-USUARIO/yourk.git](https://github.com/SEU-USUARIO/yourk.git)
   cd yourk

2. **Instalar as dependências:**
   npm install

3. **Verificar os Binários Executáveis:**
   - Certifique-se de que o arquivo `ffmpeg.exe` está presente na raiz do projeto (`Yourk/ffmpeg.exe`).
   - Certifique-se de que o `yt-dlp.exe` está na raiz ou dentro da pasta `node_modules/yt-dlp-exec/bin/`.

4. **Iniciar em Modo de Desenvolvimento:**
   npm start

---

## 📦 Como Compilar e Gerar o Instalador (.exe)

Para empacotar a aplicação e gerar o instalador `.exe` para distribuição no Windows:

npm run dist

O arquivo do instalador (ex: `Yourk Studio Setup 1.0.0.exe`) será gerado automaticamente na pasta **`dist/`**.

---

## 📄 Licença

Este projeto está licenciado sob a Licença **MIT** - consulte o arquivo [LICENSE](LICENSE) para mais detalhes.