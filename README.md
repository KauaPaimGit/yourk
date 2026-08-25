# ⚡ Yourk Studio

> Aplicação desktop para download de vídeos com seleção de resolução, visualização prévia, corte com timeline e extração de áudio.

![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)
![Electron](https://img.shields.io/badge/Electron-v28.3.3-47848F?logo=electron&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?logo=node.js&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

---

## 🚀 Funcionalidades da v1.1.0

- 📥 **Download com Seletor de Resolução:** Escolha entre qualidade Máxima, 1080p (Full HD), 720p (HD), 480p ou 360p.
- ✂️ **Linha do Tempo de Corte Unificada:** Ajuste visual com sliders sobrepostos, marcadores rápidos de ponto de início/fim [A/B] e teste de trecho antes da exportação.
- 🎵 **Extração de Áudio MP3:** Conversão direta da trilha sonora sem reencodificação de vídeo.
- 📜 **Histórico Persistente:** Armazenamento local de mídias processadas com título real, data, link original e botões para abrir ou revelar no Explorer.
- ⏱️ **Feedback Visual em Tempo Real:** Cronômetro com precisão de milissegundos, spinners de carregamento e validação estrita de URLs.
- 🎨 **Interface Dark Mode:** Identidade visual com vetores nativos (SVG) e layout responsivo em abas (Studio / Histórico).

---

## 🛠️ Tecnologias Utilizadas

- **[Electron](https://www.electronjs.org/)** — Framework desktop nativo.
- **[JavaScript Vanilla / HTML5 / CSS3]** — Interface limpa, responsiva e desacoplada de dependências pesadas.
- **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** — Motor de extração e download de mídias.
- **[FFmpeg](https://ffmpeg.org/)** — Processamento de corte rápido (`stream copy`) e conversão de áudio.

---

## 📂 Arquitetura do Projeto

```text
Yourk/
├── downloads/        # Pasta temporária/local de saída
├── src/
│   ├── assets/       # Identidade visual (icon.svg e logo.svg)
│   ├── index.html    # Estrutura visual e abas da aplicação
│   ├── styles.css    # Estilização Dark Mode e componentes
│   ├── renderer.js   # Lógica da interface, timeline e histórico
│   └── preload.js    # Ponte de comunicação segura via IPC
├── ffmpeg.exe        # Binário estático do FFmpeg (raiz)
├── yt-dlp.exe        # Binário estático do yt-dlp (raiz)
├── main.js           # Processo Principal (Backend / Rotas IPC)
└── package.json      # Dependências e scripts de build
```
---

## 🔧 Como Executar Localmente

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **Git**

### Passo a Passo

1. **Clonar o repositório:**
   git clone https://github.com/KauaPaimGit/yourk.git
   cd yourk

2. **Instalar as dependências:**
   npm install

3. **Verificar os Binários Executáveis:**
   - Certifique-se de que os arquivos `ffmpeg.exe` e `yt-dlp.exe` estão presentes na raiz do projeto.

4. **Iniciar em modo de desenvolvimento:**
   npm start

---

## 📦 Como Compilar e Gerar o Instalador (.exe)

Para empacotar a aplicação e gerar o instalador executável:

npm run dist

O instalador `Yourk Studio Setup 1.1.0.exe` será gerado automaticamente na pasta **`dist/`**.

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).
