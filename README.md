# Desktop Cat

A standalone, cute 3D yellow-and-white desktop pet powered by **Electron**, **Three.js**, and **Ollama**.

## Setup

1. Install Node.js 20+ and Ollama.
2. Install dependencies:

```bash
npm install
```

3. Pull a chat model:

```bash
ollama pull llama3.2:3b
ollama serve
```

4. Start the app:

```bash
npm start
```

## Features

- Animated low-poly 3D cat
- Drag-and-drop desktop window movement
- Always-on-top compact window
- Local AI replies through Ollama
- Configurable Ollama URL and model
- Speech bubble replies
- Buildable standalone Windows/macOS/Linux packages

## Build

```bash
npm run dist
```

Ollama runs locally and requires no API key. Your chats stay on your machine.
